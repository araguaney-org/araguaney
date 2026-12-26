"""Escrituras públicas que mandan correo: firmadas por el sitio y sin ráfagas.

Turnstile se verifica en el servidor de Next, antes de llamar a la API. Sin más,
cualquiera podía llamar a la API directo, saltarse Turnstile y usar el dominio
del proyecto para mandar correos a un tercero. Dos controles:

1. **Firma del sitio.** Con `REQUIRE_SIGNED_PUBLIC_WRITES`, las escrituras
   públicas que mandan correo exigen la firma `X-Internal-Auth` que solo pone el
   servidor de Next (`INTERNAL_API_SECRET`). Apagado por defecto: se enciende
   cuando el log confirma que la firma de producción se valida.
2. **Espera por destinatario.** Un mismo correo no recibe otra confirmación
   antes de que pase la espera configurada en el entorno
   (`EMAIL_RESEND_COOLDOWN_MINUTES`). El valor vive solo ahí: es un parámetro
   antiabuso y el repositorio es público. Sin valor, no hay espera.
"""

import logging
import os
from datetime import datetime, timedelta, timezone
from unittest.mock import MagicMock, patch

os.environ.setdefault("DATABASE_URL", "postgresql://test:test@localhost/test")
os.environ.setdefault("SECRET_KEY", "test-secret-key-for-unit-tests-only-32-chars")

import pytest  # noqa: E402
from fastapi import HTTPException  # noqa: E402
from starlette.requests import Request  # noqa: E402

from app.config import settings  # noqa: E402
from app.dependencies import require_signed_frontend  # noqa: E402
from app.main import app  # noqa: E402
from app.services.donation_service import DonationService  # noqa: E402
from tests.test_rate_limit_coverage import _walk  # noqa: E402

SECRET = "secreto-interno-de-prueba-0123456789"
COOLDOWN_ENV = "EMAIL_RESEND_COOLDOWN_MINUTES"


def _request(headers: dict[str, str]) -> Request:
    return Request({
        "type": "http",
        "method": "POST",
        "path": "/v1/public/donations",
        "headers": [(k.lower().encode(), v.encode()) for k, v in headers.items()],
        "client": ("10.0.0.1", 1234),
    })


@pytest.fixture
def signing(monkeypatch):
    monkeypatch.setattr(settings, "internal_api_secret", SECRET)
    monkeypatch.setattr(settings, "require_signed_public_writes", True)


# ── 1. Firma del sitio ─────────────────────────────────────────────────────────


def test_an_unsigned_public_write_is_refused_when_required(signing):
    with pytest.raises(HTTPException) as raised:
        require_signed_frontend(_request({}))
    assert raised.value.status_code == 403
    assert raised.value.detail["code"] == "SIGNED_REQUEST_REQUIRED"


def test_a_wrongly_signed_public_write_is_refused_when_required(signing):
    with pytest.raises(HTTPException):
        require_signed_frontend(_request({"X-Internal-Auth": "otro-secreto"}))


def test_a_signed_public_write_passes(signing):
    require_signed_frontend(_request({"X-Internal-Auth": SECRET}))


def test_nothing_is_required_while_the_switch_is_off(monkeypatch):
    monkeypatch.setattr(settings, "internal_api_secret", SECRET)
    monkeypatch.setattr(settings, "require_signed_public_writes", False)
    require_signed_frontend(_request({}))


def test_the_switch_cannot_lock_everything_out_without_a_secret(monkeypatch):
    """Encendido sin secreto no hay firma posible: se ignora y se avisa."""
    monkeypatch.setattr(settings, "internal_api_secret", "")
    monkeypatch.setattr(settings, "require_signed_public_writes", True)
    require_signed_frontend(_request({}))


def test_an_invalid_signature_is_logged_without_the_secret(signing, caplog):
    from app.utils.cloudflare import internal_signature_state

    with caplog.at_level(logging.WARNING):
        assert internal_signature_state(_request({"X-Internal-Auth": "otro-secreto"})) == "invalid"
    assert "firma interna" in caplog.text.lower()
    assert SECRET not in caplog.text
    assert "otro-secreto" not in caplog.text


@pytest.mark.parametrize(
    ("method", "path"),
    [
        ("POST", "/v1/public/donations"),
        ("POST", "/v1/public/donations/resend"),
        ("POST", "/v1/public/center-applications"),
        ("POST", "/v1/public/center-invites/accept"),
    ],
)
def test_every_public_write_that_sends_email_requires_the_signature(method, path):
    # Esta versión de FastAPI no aplana los routers en `app.routes` y las rutas
    # internas no llevan el prefijo `/v1` (ver tests/test_rate_limit_coverage.py).
    route = next(
        r for r in _walk(app.routes)
        if path.endswith(r.path) and r.path.startswith("/public/")
        and method in getattr(r, "methods", set())
    )
    calls = {dep.call for dep in route.dependant.dependencies}
    assert require_signed_frontend in calls


# ── 2. Espera por destinatario ────────────────────────────────────────────────


def _pending(sent_ago: timedelta | None):
    donation = MagicMock()
    donation.status = "PENDING_EMAIL"
    donation.donor = MagicMock(email="quien@ejemplo.test", first_name="Quien",
                               email_verify_token_hash="hash-viejo")
    donation.confirmation_sent_at = (
        None if sent_ago is None else datetime.now(timezone.utc) - sent_ago
    )
    return donation


def _resend(donation):
    svc = DonationService(MagicMock())
    with (
        patch("app.services.donation_service.DonationRepository") as repo,
        patch("app.services.donation_service.enqueue") as enqueue,
    ):
        repo.return_value.find_pending_by_email.return_value = donation
        svc.resend("quien@ejemplo.test", MagicMock())
    return enqueue


def test_a_second_confirmation_inside_the_wait_is_not_sent(monkeypatch):
    monkeypatch.setenv(COOLDOWN_ENV, "10")
    donation = _pending(timedelta(minutes=1))
    assert not _resend(donation).called
    assert donation.donor.email_verify_token_hash == "hash-viejo"


def test_a_confirmation_after_the_wait_is_sent(monkeypatch):
    monkeypatch.setenv(COOLDOWN_ENV, "10")
    assert _resend(_pending(timedelta(minutes=20))).called


def test_without_a_configured_wait_every_request_is_sent(monkeypatch):
    monkeypatch.delenv(COOLDOWN_ENV, raising=False)
    assert _resend(_pending(timedelta(seconds=5))).called


def test_a_garbage_wait_value_does_not_block_email(monkeypatch):
    monkeypatch.setenv(COOLDOWN_ENV, "mucho")
    assert _resend(_pending(timedelta(seconds=5))).called


def test_resubmitting_the_form_also_respects_the_wait(monkeypatch):
    monkeypatch.setenv(COOLDOWN_ENV, "10")
    svc = DonationService(MagicMock())
    donation = _pending(timedelta(minutes=1))
    with (
        patch("app.services.donation_service.DonationRepository"),
        patch("app.services.donation_service.enqueue") as enqueue,
    ):
        svc._resend_if_pending(donation, MagicMock())
    assert not enqueue.called
