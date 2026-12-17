"""La ficha pública de una campaña respeta `is_public`.

`is_public` es la decisión explícita de enseñar una campaña al mundo. El listado
y el sitemap ya la respetaban, pero la ficha por slug no: una campaña interna
con slug se podía abrir (e indexar) con solo adivinar la dirección, que es
justo la exposición que la migración 032 quiso cerrar.
"""

import os

os.environ.setdefault("DATABASE_URL", "postgresql://test:test@localhost/test")
os.environ.setdefault("SECRET_KEY", "test-secret-key-for-unit-tests-only-32-chars")
os.environ.setdefault("FRONTEND_URL", "http://localhost:3000")

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.ext.compiler import compiles
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool


@compiles(JSONB, "sqlite")
def _jsonb_as_json(element, compiler, **kw):  # noqa: ANN001, ANN003
    return "JSON"


from app.database import Base, get_db  # noqa: E402
from app.main import app  # noqa: E402
from app.models.campaign import Campaign  # noqa: E402
from app.utils import cache  # noqa: E402
from app.utils.rate_limit import limiter  # noqa: E402

limiter.enabled = False


@pytest.fixture
def client(monkeypatch):
    engine = create_engine(
        "sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool
    )
    Base.metadata.create_all(engine)
    Sessions = sessionmaker(bind=engine, autoflush=False, autocommit=False, expire_on_commit=False)
    db = Sessions()
    db.add_all([
        Campaign(name="Abierta", slug="abierta", is_active=True, is_public=True, is_general=False),
        Campaign(name="Interna", slug="interna", is_active=True, is_public=False, is_general=False),
        Campaign(name="Cerrada", slug="cerrada", is_active=False, is_public=True, is_general=False),
    ])
    db.commit()
    db.close()
    monkeypatch.setattr(cache, "get", lambda key: None)
    monkeypatch.setattr(cache, "set", lambda key, value, ttl=None: None)

    def override_get_db():
        session = Sessions()
        try:
            yield session
        finally:
            session.close()

    app.dependency_overrides[get_db] = override_get_db
    yield TestClient(app)
    app.dependency_overrides.pop(get_db, None)
    Base.metadata.drop_all(engine)
    engine.dispose()


def test_a_public_campaign_has_a_public_page(client):
    response = client.get("/v1/public/campaigns/abierta")
    assert response.status_code == 200
    assert response.json()["name"] == "Abierta"


def test_an_internal_campaign_is_not_reachable_by_slug(client):
    """Interna = no pública: 404 igual que si no existiera, sin confirmar que existe."""
    assert client.get("/v1/public/campaigns/interna").status_code == 404


def test_an_inactive_campaign_is_not_reachable(client):
    assert client.get("/v1/public/campaigns/cerrada").status_code == 404


def test_the_listing_and_the_page_agree(client):
    listed = {c["slug"] for c in client.get("/v1/public/campaigns").json()}
    assert listed == {"abierta"}
