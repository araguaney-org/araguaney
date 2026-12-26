"""En producción, sin ENCRYPTION_KEY o con DEBUG, el arranque falla."""

import pytest

from app.config import settings
from app.utils.production_guard import assert_production_safe


@pytest.fixture
def production(monkeypatch):
    monkeypatch.setenv("RAILWAY_ENVIRONMENT_NAME", "production")
    monkeypatch.setattr(settings, "encryption_key", "una-llave-de-prueba")
    monkeypatch.setattr(settings, "debug", False)


def test_a_complete_production_configuration_starts(production):
    assert_production_safe()


def test_production_without_an_encryption_key_does_not_start(production, monkeypatch):
    monkeypatch.setattr(settings, "encryption_key", "")
    with pytest.raises(RuntimeError, match="ENCRYPTION_KEY"):
        assert_production_safe()


def test_production_with_debug_does_not_start(production, monkeypatch):
    monkeypatch.setattr(settings, "debug", True)
    with pytest.raises(RuntimeError, match="DEBUG"):
        assert_production_safe()


def test_outside_production_it_only_warns(monkeypatch):
    monkeypatch.delenv("RAILWAY_ENVIRONMENT_NAME", raising=False)
    monkeypatch.setattr(settings, "encryption_key", "")
    monkeypatch.setattr(settings, "debug", True)
    assert_production_safe()
