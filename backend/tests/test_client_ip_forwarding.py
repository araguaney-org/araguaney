"""La IP del visitante cuando la petición la hace el servidor de Next.

Las server actions y los route handlers llaman a la API desde Vercel, directo a
Railway. Para el backend, todas esas peticiones anónimas tenían la IP de salida
de Vercel, así que compartían un mismo límite de peticiones: alguien fallando el
login a propósito, o un pico normal de una campaña, agotaba el límite de todos.

El servidor de Next ahora manda la IP del visitante en `X-Client-IP`, firmada con
`INTERNAL_API_SECRET`, un secreto que solo conocen Vercel y Railway. Sin la firma
correcta el encabezado se ignora: si no, cualquiera elegiría su propia IP y con
ella un límite nuevo en cada petición.
"""

import os

os.environ.setdefault("DATABASE_URL", "postgresql://test:test@localhost/test")
os.environ.setdefault("SECRET_KEY", "test-secret-key-for-unit-tests-only-32-chars")

import pytest  # noqa: E402
from starlette.requests import Request  # noqa: E402

from app.config import settings  # noqa: E402
from app.utils.cloudflare import get_client_ip  # noqa: E402
from app.utils.rate_limit import rate_limit_key  # noqa: E402

SECRET = "secreto-interno-de-prueba-0123456789"


def _request(headers: dict[str, str], peer: str = "10.0.0.1") -> Request:
    return Request(
        {
            "type": "http",
            "method": "POST",
            "path": "/v1/auth/login",
            "headers": [(k.lower().encode(), v.encode()) for k, v in headers.items()],
            "client": (peer, 1234),
        }
    )


@pytest.fixture
def internal_secret(monkeypatch):
    monkeypatch.setattr(settings, "internal_api_secret", SECRET)


def test_signed_client_ip_from_the_next_server_is_trusted(internal_secret):
    request = _request({
        "X-Forwarded-For": "76.76.21.9",
        "X-Client-IP": "201.141.10.20",
        "X-Internal-Auth": SECRET,
    })
    assert get_client_ip(request) == "201.141.10.20"


def test_two_visitors_behind_vercel_get_different_rate_limit_keys(internal_secret):
    first = _request({"X-Forwarded-For": "76.76.21.9", "X-Client-IP": "201.141.10.20",
                      "X-Internal-Auth": SECRET})
    second = _request({"X-Forwarded-For": "76.76.21.9", "X-Client-IP": "187.190.5.7",
                       "X-Internal-Auth": SECRET})
    assert rate_limit_key(first) != rate_limit_key(second)


def test_client_ip_without_the_secret_is_ignored(internal_secret):
    request = _request({"X-Forwarded-For": "76.76.21.9", "X-Client-IP": "1.2.3.4"})
    assert get_client_ip(request) == "76.76.21.9"


def test_client_ip_with_a_wrong_secret_is_ignored(internal_secret):
    request = _request({"X-Forwarded-For": "76.76.21.9", "X-Client-IP": "1.2.3.4",
                        "X-Internal-Auth": "otro-secreto"})
    assert get_client_ip(request) == "76.76.21.9"


def test_client_ip_is_ignored_when_no_secret_is_configured(monkeypatch):
    """Sin secreto configurado nadie puede firmar: desplegar no cambia nada."""
    monkeypatch.setattr(settings, "internal_api_secret", "")
    request = _request({"X-Forwarded-For": "76.76.21.9", "X-Client-IP": "1.2.3.4",
                        "X-Internal-Auth": ""})
    assert get_client_ip(request) == "76.76.21.9"


def test_a_signed_value_that_is_not_an_ip_is_ignored(internal_secret):
    request = _request({"X-Forwarded-For": "76.76.21.9", "X-Client-IP": "no-es-una-ip",
                        "X-Internal-Auth": SECRET})
    assert get_client_ip(request) == "76.76.21.9"


def test_cloudflare_header_still_wins_for_browser_traffic(internal_secret):
    request = _request({"CF-Connecting-IP": "189.203.1.1", "X-Forwarded-For": "172.70.0.1"})
    assert get_client_ip(request) == "189.203.1.1"


def test_ipv6_addresses_in_the_same_64_share_a_rate_limit_key():
    """Una /64 entera es de un mismo cliente: si cada dirección tuviera su propio
    límite, bastaría con rotar dentro de la /64 para no toparse nunca con él."""
    first = _request({"CF-Connecting-IP": "2001:db8:abcd:12::1"})
    second = _request({"CF-Connecting-IP": "2001:db8:abcd:12:ffff:ffff:ffff:fffe"})
    other = _request({"CF-Connecting-IP": "2001:db8:abcd:13::1"})
    assert rate_limit_key(first) == rate_limit_key(second)
    assert rate_limit_key(first) != rate_limit_key(other)


def test_ipv4_rate_limit_key_is_unchanged():
    assert rate_limit_key(_request({"CF-Connecting-IP": "189.203.1.1"})) == "ip:189.203.1.1"


def test_ipv4_mapped_addresses_keep_their_own_key():
    """Una IPv4 escrita como IPv6 (`::ffff:a.b.c.d`) no se trunca a /64: si se
    truncara, todas las IPv4 compartirían una sola cubeta."""
    first = rate_limit_key(_request({"CF-Connecting-IP": "::ffff:203.0.113.5"}))
    second = rate_limit_key(_request({"CF-Connecting-IP": "::ffff:198.51.100.7"}))
    assert first == "ip:203.0.113.5"
    assert first != second
