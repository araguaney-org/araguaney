"""Ni datos personales ni tokens en alertas, logs ni Sentry.

El token de gestión de una donación (30 días, permite cancelarla y editarla) va
en la ruta, así que la ruta real llegaba a la alerta de Slack, al log y a
Sentry. Y un error de SQLAlchemy incluye los valores de la consulta, entre ellos
el correo de quien dona. Los UUID se conservan: sirven para depurar y no dan
acceso a nada.
"""

import os

os.environ.setdefault("DATABASE_URL", "postgresql://test:test@localhost/test")
os.environ.setdefault("SECRET_KEY", "test-secret-key-for-unit-tests-only-32-chars")

from app.utils.redact import redact  # noqa: E402
from app.utils.sentry_setup import api_sentry_options, scrub_event  # noqa: E402

TOKEN = "Zq3_kd8LmA0b-Xy7Rt5Uv1Wn9Pe2Hs4Fj6Gc8Bv0Nm"
UUID = "7b0f0a2e-5c1d-4c8e-9a51-2f3d0c6b9e11"


def test_emails_are_redacted():
    text = "[parameters: ('donante@ejemplo.org', 'Ana')]"
    assert "donante@ejemplo.org" not in redact(text)
    assert "[correo]" in redact(text)


def test_tokens_in_paths_and_queries_are_redacted():
    assert TOKEN not in redact(f"/v1/public/donations/manage/{TOKEN}/items")
    assert TOKEN not in redact(f"/v1/auth/verify-email?token={TOKEN}")


def test_uuids_and_ordinary_text_survive():
    text = f"GET /v1/boxes/{UUID} IntegrityError en BX-AB12CD"
    assert redact(text) == text


def test_sentry_events_lose_tokens_and_emails():
    event = {
        "request": {"url": f"https://api.ejemplo.org/v1/public/donations/manage/{TOKEN}",
                    "query_string": f"token={TOKEN}"},
        "exception": {"values": [{"type": "IntegrityError",
                                  "value": "duplicate key (email)=(donante@ejemplo.org)"}]},
        "logentry": {"message": f"falló {TOKEN}"},
    }
    cleaned = scrub_event(event, {})
    serialized = repr(cleaned)
    assert TOKEN not in serialized
    assert "donante@ejemplo.org" not in serialized
    assert cleaned["exception"]["values"][0]["type"] == "IntegrityError"


def test_sentry_uses_the_scrubber():
    assert api_sentry_options("https://k@o.ingest.sentry.io/1", "test")["before_send"] is scrub_event


def test_database_errors_do_not_carry_their_values():
    from app.database import engine

    assert engine.hide_parameters is True


def test_long_column_names_survive():
    text = 'null value in column "temp_password_expires_at" violates not-null constraint'
    assert redact(text) == text


def test_strip_html_does_not_turn_escaped_tags_into_real_ones():
    from app.utils.sanitize import strip_html

    assert "<" not in strip_html("&lt;img src=x onerror=alert(1)&gt;Urgente")
    assert strip_html("Agua &amp; víveres") == "Agua & víveres"
