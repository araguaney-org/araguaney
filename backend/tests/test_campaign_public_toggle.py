"""Quien administra campañas decide cuáles se enseñan en `/eventos/{slug}`.

`campaigns.is_public` ya filtraba el listado, el sitemap y la ficha por slug,
pero nada podía encenderlo: ni el alta ni la edición lo aceptaban. Ninguna
campaña podía ser pública. Estas pruebas fijan el interruptor de punta a punta:
el contrato lo acepta y lo devuelve, la campaña general nunca se publica, el
aviso a IndexNow sale solo cuando la página de verdad se vuelve pública y la
caché pública se vacía cuando cambia algo que esa página enseña.
"""

import os

os.environ.setdefault("DATABASE_URL", "postgresql://test:test@localhost/test")
os.environ.setdefault("SECRET_KEY", "test-secret-key-for-unit-tests-only-32-chars")
os.environ.setdefault("FRONTEND_URL", "http://localhost:3000")

import uuid  # noqa: E402
from unittest.mock import patch  # noqa: E402

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402
from sqlalchemy import create_engine  # noqa: E402
from sqlalchemy.dialects.postgresql import JSONB  # noqa: E402
from sqlalchemy.ext.compiler import compiles  # noqa: E402
from sqlalchemy.orm import sessionmaker  # noqa: E402
from sqlalchemy.pool import StaticPool  # noqa: E402


@compiles(JSONB, "sqlite")
def _jsonb_as_json(element, compiler, **kw):  # noqa: ANN001, ANN003
    return "JSON"


from app.database import Base, get_db  # noqa: E402
from app.dependencies import get_current_user  # noqa: E402
from app.main import app  # noqa: E402
from app.models.campaign import Campaign  # noqa: E402
from app.models.user import User  # noqa: E402
from app.utils import cache  # noqa: E402
from app.utils.rate_limit import limiter  # noqa: E402

limiter.enabled = False


def _national_admin() -> User:
    return User(
        id=uuid.uuid4(),
        email="admin@example.test",
        username="admin",
        role="user",
        center_role="national_admin",
        center_id=None,
        is_active=True,
    )


@pytest.fixture
def env(monkeypatch):
    engine = create_engine(
        "sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool
    )
    Base.metadata.create_all(engine)
    Sessions = sessionmaker(bind=engine, autoflush=False, autocommit=False, expire_on_commit=False)
    db = Sessions()
    general = Campaign(
        name="Donaciones Generales", slug="donaciones-generales",
        is_active=True, is_general=True, is_public=False,
    )
    db.add(general)
    db.commit()
    general_id = general.id
    db.close()

    deleted: list[str] = []
    monkeypatch.setattr(cache, "get", lambda key: None)
    monkeypatch.setattr(cache, "set", lambda key, value, ttl=None: None)
    monkeypatch.setattr(cache, "delete", lambda key: deleted.append(key))

    def override_get_db():
        session = Sessions()
        try:
            yield session
        finally:
            session.close()

    app.dependency_overrides[get_db] = override_get_db
    app.dependency_overrides[get_current_user] = _national_admin
    with patch("app.services.campaign_service.enqueue") as mock_enqueue:
        yield {
            "client": TestClient(app),
            "enqueue": mock_enqueue,
            "deleted": deleted,
            "general_id": general_id,
        }
    app.dependency_overrides.pop(get_db, None)
    app.dependency_overrides.pop(get_current_user, None)
    Base.metadata.drop_all(engine)
    engine.dispose()


def _indexnow_paths(mock_enqueue) -> list[str]:
    return [
        call.args[2] for call in mock_enqueue.call_args_list
        if call.args[1] == "submit_indexnow_task"
    ]


def _create(client, **body) -> dict:
    response = client.post("/v1/campaigns", json={"name": "Sismo Caracas", **body})
    assert response.status_code == 201, response.text
    return response.json()


# ── Alta ──────────────────────────────────────────────────────────────────────

def test_a_new_campaign_is_internal_by_default(env):
    created = _create(env["client"])
    assert created["is_public"] is False
    assert env["client"].get(f"/v1/public/campaigns/{created['slug']}").status_code == 404


def test_a_campaign_created_public_has_a_public_page(env):
    created = _create(env["client"], is_public=True)
    assert created["is_public"] is True
    page = env["client"].get(f"/v1/public/campaigns/{created['slug']}")
    assert page.status_code == 200
    listed = {c["slug"] for c in env["client"].get("/v1/public/campaigns").json()}
    assert created["slug"] in listed


def test_an_internal_campaign_does_not_ping_indexnow(env):
    _create(env["client"])
    assert _indexnow_paths(env["enqueue"]) == []


def test_a_public_campaign_pings_indexnow_on_create(env):
    created = _create(env["client"], is_public=True)
    assert _indexnow_paths(env["enqueue"]) == [f"/eventos/{created['slug']}"]


def test_creating_a_public_campaign_refreshes_the_public_listing(env):
    _create(env["client"], is_public=True)
    assert "public:campaigns" in env["deleted"]


# ── Edición ───────────────────────────────────────────────────────────────────

def test_toggling_public_on_and_off(env):
    client = env["client"]
    created = _create(client)
    slug = created["slug"]

    on = client.patch(f"/v1/campaigns/{created['id']}", json={"is_public": True})
    assert on.status_code == 200
    assert on.json()["is_public"] is True
    assert client.get(f"/v1/public/campaigns/{slug}").status_code == 200

    off = client.patch(f"/v1/campaigns/{created['id']}", json={"is_public": False})
    assert off.status_code == 200
    assert off.json()["is_public"] is False
    assert client.get(f"/v1/public/campaigns/{slug}").status_code == 404


def test_publishing_pings_indexnow_once(env):
    client = env["client"]
    created = _create(client)
    client.patch(f"/v1/campaigns/{created['id']}", json={"is_public": True})
    # Ya era pública: editar la descripción no vuelve a avisar.
    client.patch(f"/v1/campaigns/{created['id']}", json={"description": "Otra"})
    assert _indexnow_paths(env["enqueue"]) == [f"/eventos/{created['slug']}"]


def test_reactivating_a_public_campaign_pings_indexnow(env):
    client = env["client"]
    created = _create(client)
    client.patch(f"/v1/campaigns/{created['id']}", json={"is_active": False})
    client.patch(f"/v1/campaigns/{created['id']}", json={"is_public": True})
    # Pública pero inactiva: la página sigue cerrada, no hay nada que indexar.
    assert _indexnow_paths(env["enqueue"]) == []
    client.patch(f"/v1/campaigns/{created['id']}", json={"is_active": True})
    assert _indexnow_paths(env["enqueue"]) == [f"/eventos/{created['slug']}"]


def test_unpublishing_does_not_ping_indexnow(env):
    client = env["client"]
    created = _create(client, is_public=True)
    env["enqueue"].reset_mock()
    client.patch(f"/v1/campaigns/{created['id']}", json={"is_public": False})
    assert _indexnow_paths(env["enqueue"]) == []


@pytest.mark.parametrize(
    "change",
    [
        {"is_public": True},
        {"is_active": False},
        {"name": "Nuevo nombre"},
        {"description": "Nueva descripción"},
        {"start_date": "2026-06-24"},
        {"end_date": "2026-12-31"},
        {"destination_country": "VE"},
    ],
)
def test_changes_shown_on_the_public_page_clear_its_cache(env, change):
    created = _create(env["client"])
    env["deleted"].clear()
    response = env["client"].patch(f"/v1/campaigns/{created['id']}", json=change)
    assert response.status_code == 200, response.text
    assert "public:campaigns" in env["deleted"]
    assert f"public:campaign:{created['slug']}" in env["deleted"]


def test_a_change_the_public_page_does_not_show_keeps_the_cache(env):
    created = _create(env["client"])
    env["deleted"].clear()
    env["client"].patch(f"/v1/campaigns/{created['id']}", json={"weight_goal_kg": "120.5"})
    assert env["deleted"] == []


# ── Campaña general ───────────────────────────────────────────────────────────

def test_the_general_campaign_can_never_be_public(env):
    response = env["client"].patch(
        f"/v1/campaigns/{env['general_id']}", json={"is_public": True}
    )
    assert response.status_code == 422
    body = response.json()
    assert body["error"]["code"] == "PROTECTED_CAMPAIGN"
    assert _indexnow_paths(env["enqueue"]) == []
    assert env["client"].get("/v1/public/campaigns/donaciones-generales").status_code == 404


def test_the_general_campaign_can_be_kept_internal(env):
    """Mandar `false` explícito a la general no es un error: ya es lo que es."""
    response = env["client"].patch(
        f"/v1/campaigns/{env['general_id']}", json={"is_public": False}
    )
    assert response.status_code == 200
    assert response.json()["is_public"] is False


# ── Autorización ──────────────────────────────────────────────────────────────

def test_a_coordinator_cannot_publish_a_campaign(env):
    created = _create(env["client"])
    coordinator = _national_admin()
    coordinator.center_role = "coordinator"
    coordinator.center_id = uuid.uuid4()
    app.dependency_overrides[get_current_user] = lambda: coordinator
    response = env["client"].patch(f"/v1/campaigns/{created['id']}", json={"is_public": True})
    assert response.status_code == 403
