"""Una cuenta de IA sin créditos tiene que sonar; un límite de tasa, no.

El 2026-11-28 la cuenta del proveedor llevaba un tiempo sin créditos con las
cuatro capacidades encendidas, y cada fallo quedó como *warning*: ni Sentry ni
Slack se enteraron. Estas pruebas fijan la separación entre las dos clases de
falla y que la de la cuenta sale como error, con alerta, sin dejar de caer a
`AIUnavailable` para quien llama.
"""

import logging
import os

os.environ.setdefault("DATABASE_URL", "postgresql://test:test@localhost/test")
os.environ.setdefault("SECRET_KEY", "test-secret-key-for-unit-tests-only-32-chars")

import pytest  # noqa: E402

from app.services.ai import provider_alerts  # noqa: E402
from app.services.ai.provider import AIUnavailable, OpenAICompatibleProvider  # noqa: E402


class FakeAPIError(Exception):
    """Lo mínimo que exponen los errores de los SDK compatibles con OpenAI."""

    def __init__(self, status_code: int, code: str | None = None) -> None:
        super().__init__(f"Error code: {status_code}")
        self.status_code = status_code
        self.body = {"error": {"code": code}} if code else None


@pytest.mark.parametrize(
    ("exc", "expected"),
    [
        (FakeAPIError(429, "insufficient_quota"), "quota"),
        (FakeAPIError(429, "credit_balance_exhausted"), "quota"),
        (FakeAPIError(402), "quota"),
        (FakeAPIError(401, "invalid_api_key"), "auth"),
        (FakeAPIError(403), "auth"),
        (FakeAPIError(404, "model_not_found"), "model"),
        (FakeAPIError(429, "rate_limit_exceeded"), None),
        (FakeAPIError(500), None),
        (TimeoutError("read timeout"), None),
    ],
)
def test_account_failures_are_told_apart_from_transient_ones(exc, expected):
    assert provider_alerts.classify_account_failure(exc) == expected


def _provider_that_raises(exc: Exception) -> OpenAICompatibleProvider:
    provider = OpenAICompatibleProvider.__new__(OpenAICompatibleProvider)

    class _Completions:
        def create(self, **_kwargs):
            raise exc

    class _Chat:
        completions = _Completions()

    class _Client:
        chat = _Chat()

    provider._client = _Client()
    provider._model = "test-model"
    return provider


def test_an_exhausted_account_is_logged_as_error_and_alerts(monkeypatch, caplog):
    sent = []
    monkeypatch.setattr(provider_alerts, "_send_alert", lambda kind, exc: sent.append(kind))

    class _InlineThread:
        def __init__(self, target, args, daemon):
            self._run = lambda: target(*args)

        def start(self):
            self._run()

    monkeypatch.setattr(provider_alerts.threading, "Thread", _InlineThread)
    provider = _provider_that_raises(FakeAPIError(429, "credit_balance_exhausted"))

    with caplog.at_level(logging.WARNING), pytest.raises(AIUnavailable):
        provider._chat([{"role": "user", "content": "x"}], max_tokens=10)

    assert sent == ["quota"]
    assert any(r.levelno == logging.ERROR and r.name.endswith("provider_alerts") for r in caplog.records)


def test_a_transient_failure_stays_a_warning_without_alert(monkeypatch, caplog):
    sent = []
    monkeypatch.setattr(provider_alerts, "_send_alert", lambda kind, exc: sent.append(kind))
    provider = _provider_that_raises(FakeAPIError(429, "rate_limit_exceeded"))

    with caplog.at_level(logging.WARNING), pytest.raises(AIUnavailable):
        provider._chat([{"role": "user", "content": "x"}], max_tokens=10)

    assert sent == []
    assert not any(r.levelno >= logging.ERROR for r in caplog.records)
    assert any("El proveedor de IA falló" in r.getMessage() for r in caplog.records)


def test_the_slack_alert_respects_the_noise_budget(monkeypatch):
    sent = []
    seen: set[str] = set()

    def fake_should_send(key: str) -> bool:
        first = key not in seen
        seen.add(key)
        return first

    monkeypatch.setattr("app.utils.alert_budget.should_send", fake_should_send)
    monkeypatch.setattr("app.utils.slack.notify_slack_sync", lambda text, channel: sent.append(text))

    for _ in range(3):
        provider_alerts._send_alert("quota", FakeAPIError(429, "insufficient_quota"))

    assert len(sent) == 1
    assert "sin créditos" in sent[0]
