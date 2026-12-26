"""El webhook de Resend: la firma antes que la base, y un solo techo de gasto.

La ruta está exenta del modo Cloudflare-only (Resend no puede mandar el secreto
del borde) y se autentica con la firma de Svix. Dos reglas:

1. **Sin firma válida no se abre la base.** Abrir una sesión antes de verificar
   le regalaba una conexión a cualquiera que encontrara la URL.
2. **Una sola cubeta para la ruta.** Su límite es un techo de gasto, no uno por
   cliente: las entregas reales de Resend ya llegan de un puñado de direcciones.
   Por cliente, quien llegara directo al origen falsificando la IP tendría una
   cubeta nueva en cada petición.
"""

import base64
import json
import os
from datetime import datetime, timezone
from unittest.mock import MagicMock, patch

os.environ.setdefault("DATABASE_URL", "postgresql://test:test@localhost/test")
os.environ.setdefault("SECRET_KEY", "test-secret-key-for-unit-tests-only-32-chars")

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402
from starlette.requests import Request  # noqa: E402
from svix.webhooks import Webhook  # noqa: E402

from app.config import settings  # noqa: E402
from app.main import app  # noqa: E402
from app.utils.rate_limit import limiter, rate_limit_key  # noqa: E402

SECRET = "whsec_" + base64.b64encode(b"secreto-de-prueba-del-webhook-32b").decode()


@pytest.fixture
def api(monkeypatch):
    monkeypatch.setattr(settings, "resend_webhook_secret", SECRET)
    limiter.enabled = False
    try:
        yield TestClient(app)
    finally:
        limiter.enabled = True


def _signed(body: bytes, msg_id: str = "msg_prueba") -> dict[str, str]:
    now = datetime.now(timezone.utc)
    signature = Webhook(SECRET).sign(msg_id, now, body.decode())
    return {
        "svix-id": msg_id,
        "svix-timestamp": str(int(now.timestamp())),
        "svix-signature": signature,
        "content-type": "application/json",
    }


def test_a_bad_signature_never_opens_the_database(api):
    body = json.dumps({"type": "email.bounced", "data": {}}).encode()
    with patch("app.routers.resend_webhook.SessionLocal") as session_factory:
        response = api.post("/webhooks/resend", content=body, headers={
            "svix-id": "msg_x", "svix-timestamp": "0", "svix-signature": "v1,nada",
        })
    assert response.status_code == 401
    assert not session_factory.called


def test_a_valid_event_is_recorded(api):
    body = json.dumps({"type": "email.bounced", "data": {"to": ["x@ejemplo.test"]}}).encode()
    with (
        patch("app.routers.resend_webhook.SessionLocal") as session_factory,
        patch("app.routers.resend_webhook.EmailFailureService") as service,
    ):
        response = api.post("/webhooks/resend", content=body, headers=_signed(body))
    assert response.status_code == 200
    assert session_factory.called
    event_type, svix_id, _ = service.return_value.record_event.call_args[0]
    assert (event_type, svix_id) == ("email.bounced", "msg_prueba")


def _request(path: str, ip: str) -> Request:
    return Request({
        "type": "http", "method": "POST", "path": path,
        "headers": [(b"cf-connecting-ip", ip.encode())],
        "client": ("10.0.0.1", 1234),
    })


def test_the_webhook_shares_one_rate_limit_bucket_whatever_ip_it_claims():
    first = rate_limit_key(_request("/webhooks/resend", "1.1.1.1"))
    second = rate_limit_key(_request("/webhooks/resend", "2.2.2.2"))
    assert first == second


def test_other_routes_still_limit_per_client():
    first = rate_limit_key(_request("/v1/auth/login", "1.1.1.1"))
    second = rate_limit_key(_request("/v1/auth/login", "2.2.2.2"))
    assert first != second
