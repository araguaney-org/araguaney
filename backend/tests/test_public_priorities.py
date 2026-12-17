"""Prioridades de todas las campañas públicas, en una sola lectura.

La página pública `/necesidades` enseñaba el inventario sellado sumado entre
centros, y se leía como una lista de compras: lo que más hay parecía lo que más
falta. Además exponía la operación (cuánto guarda cada categoría, los errores de
captura). Ahora enseña lo que cada campaña pública marca como urgente, como algo
que también se recibe o como algo que ya sobra.

Estas pruebas fijan qué campañas entran (activas, públicas, no generales y con
al menos una prioridad), el orden, la forma exacta de la respuesta (sin ids, sin
centros, sin cifras de inventario), la caché y su invalidación.
"""

import os

os.environ.setdefault("DATABASE_URL", "postgresql://test:test@localhost/test")
os.environ.setdefault("SECRET_KEY", "test-secret-key-for-unit-tests-only-32-chars")
os.environ.setdefault("FRONTEND_URL", "http://localhost:3000")

import inspect  # noqa: E402
import uuid  # noqa: E402
from datetime import datetime, timezone  # noqa: E402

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
from app.models.campaign_priority import CampaignPriority  # noqa: E402
from app.models.product_type import ProductType  # noqa: E402
from app.models.user import User  # noqa: E402
from app.routers import dashboard as dashboard_router  # noqa: E402
from app.utils import cache  # noqa: E402
from app.utils.rate_limit import limiter  # noqa: E402

limiter.enabled = False

ADMIN_ID = uuid.uuid4()
PRIORITIES_KEY = "public:priorities"


def _campaign(name: str, slug: str, created: int, **flags) -> Campaign:
    values = {"is_active": True, "is_public": True, "is_general": False}
    values.update(flags)
    return Campaign(
        name=name,
        slug=slug,
        destination_country="VE",
        created_at=datetime(2026, 1, created, tzinfo=timezone.utc),
        **values,
    )


@pytest.fixture
def env(monkeypatch):
    engine = create_engine(
        "sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool
    )
    Base.metadata.create_all(engine)
    Sessions = sessionmaker(bind=engine, autoflush=False, autocommit=False, expire_on_commit=False)
    db = Sessions()
    db.add(User(
        id=ADMIN_ID, email="admin@example.test", username="admin", hashed_password="x",
        role="user", center_role="national_admin",
    ))
    older = _campaign("Terremoto", "terremoto", 1)
    newer = _campaign("Huracán", "huracan", 5)
    empty = _campaign("Sin prioridades", "sin-prioridades", 9)
    private = _campaign("Interna", "interna", 2, is_public=False)
    inactive = _campaign("Cerrada", "cerrada", 3, is_active=False)
    general = _campaign("Donaciones Generales", "donaciones-generales", 4, is_general=True, is_public=False)
    db.add_all([older, newer, empty, private, inactive, general])
    db.flush()
    insulin = ProductType(category="MEDICINE", display_name="Insulina")
    db.add(insulin)
    db.flush()
    db.add_all([
        CampaignPriority(campaign_id=older.id, category="TOOL", level="ENOUGH"),
        CampaignPriority(campaign_id=older.id, category="WATER", level="URGENT", note="Garrafones"),
        CampaignPriority(
            campaign_id=older.id, category="MEDICINE", product_type_id=insulin.id, level="URGENT",
        ),
        CampaignPriority(campaign_id=newer.id, category="FOOD", level="ACCEPTED"),
        # Las de campañas que no son públicas nunca salen.
        CampaignPriority(campaign_id=private.id, category="FOOD", level="URGENT"),
        CampaignPriority(campaign_id=inactive.id, category="HYGIENE", level="URGENT"),
        CampaignPriority(campaign_id=general.id, category="WATER", level="URGENT"),
    ])
    db.commit()
    ids = {"older": older.id, "newer": newer.id, "private": private.id, "insulin": insulin.id}
    db.close()

    store: dict[str, str] = {}
    deleted: list[str] = []
    monkeypatch.setattr(cache, "get", lambda key: store.get(key))
    monkeypatch.setattr(cache, "set", lambda key, value, ttl=None: store.__setitem__(key, value))

    def _delete(key: str) -> None:
        deleted.append(key)
        store.pop(key, None)

    monkeypatch.setattr(cache, "delete", _delete)

    def override_get_db():
        session = Sessions()
        try:
            yield session
        finally:
            session.close()

    admin = User(
        id=ADMIN_ID, email="admin@example.test", username="admin", role="user",
        center_role="national_admin", center_id=None, is_active=True,
    )
    app.dependency_overrides[get_db] = override_get_db
    app.dependency_overrides[get_current_user] = lambda: admin
    yield {
        "client": TestClient(app), "ids": ids, "store": store, "deleted": deleted,
    }
    app.dependency_overrides.pop(get_db, None)
    app.dependency_overrides.pop(get_current_user, None)
    Base.metadata.drop_all(engine)
    engine.dispose()


def _get(env) -> dict:
    response = env["client"].get("/v1/public/priorities")
    assert response.status_code == 200, response.text
    return response.json()


# ── Qué campañas entran y en qué orden ───────────────────────────────────────

def test_only_active_public_non_general_campaigns_with_priorities_are_listed(env):
    slugs = [c["slug"] for c in _get(env)["campaigns"]]
    # Ni la interna, ni la cerrada, ni la general, ni la que no marca nada.
    assert slugs == ["huracan", "terremoto"]


def test_campaigns_are_ordered_newest_first(env):
    slugs = [c["slug"] for c in _get(env)["campaigns"]]
    assert slugs == ["huracan", "terremoto"]


def test_priorities_inside_a_campaign_follow_the_campaign_page_order(env):
    terremoto = _get(env)["campaigns"][1]
    assert terremoto["priorities"] == [
        {"category": "MEDICINE", "product_display_name": "Insulina", "level": "URGENT", "note": None},
        {"category": "WATER", "product_display_name": None, "level": "URGENT", "note": "Garrafones"},
        {"category": "TOOL", "product_display_name": None, "level": "ENOUGH", "note": None},
    ]


def test_shape_carries_no_ids_no_centers_and_no_stock(env):
    body = _get(env)
    assert set(body) == {"campaigns"}
    for campaign in body["campaigns"]:
        assert set(campaign) == {"slug", "name", "destination_country", "priorities"}
        for priority in campaign["priorities"]:
            assert set(priority) == {"category", "product_display_name", "level", "note"}


def test_empty_when_no_public_campaign_has_priorities(env):
    for key in ("older", "newer"):
        env["client"].patch(f"/v1/campaigns/{env['ids'][key]}", json={"is_public": False})
    assert _get(env) == {"campaigns": []}


# ── Caché ─────────────────────────────────────────────────────────────────────

def test_response_is_cached_under_an_explicit_key(env):
    _get(env)
    assert PRIORITIES_KEY in env["store"]


def test_response_is_cacheable_at_the_edge(env):
    response = env["client"].get("/v1/public/priorities")
    assert "public" in response.headers["cache-control"]
    assert "s-maxage" in response.headers["cache-control"]


def test_a_cached_copy_is_served_without_touching_the_database(env):
    env["store"][PRIORITIES_KEY] = '{"campaigns": []}'
    assert _get(env) == {"campaigns": []}


def test_setting_a_priority_clears_the_aggregate(env):
    _get(env)
    response = env["client"].put(
        f"/v1/campaigns/{env['ids']['newer']}/priorities", json={"category": "WATER", "level": "URGENT"},
    )
    assert response.status_code == 200, response.text
    assert PRIORITIES_KEY in env["deleted"]
    water = [p for p in _get(env)["campaigns"][0]["priorities"] if p["category"] == "WATER"]
    assert water == [{"category": "WATER", "product_display_name": None, "level": "URGENT", "note": None}]


def test_clearing_a_priority_clears_the_aggregate(env):
    created = env["client"].put(
        f"/v1/campaigns/{env['ids']['newer']}/priorities", json={"category": "WATER", "level": "URGENT"},
    ).json()
    env["deleted"].clear()
    env["client"].delete(f"/v1/campaigns/{env['ids']['newer']}/priorities/{created['id']}")
    assert PRIORITIES_KEY in env["deleted"]


def test_unpublishing_a_campaign_clears_the_aggregate(env):
    _get(env)
    env["client"].patch(f"/v1/campaigns/{env['ids']['older']}", json={"is_public": False})
    assert PRIORITIES_KEY in env["deleted"]
    assert [c["slug"] for c in _get(env)["campaigns"]] == ["huracan"]


def test_deactivating_a_campaign_clears_the_aggregate(env):
    _get(env)
    env["client"].patch(f"/v1/campaigns/{env['ids']['older']}", json={"is_active": False})
    assert PRIORITIES_KEY in env["deleted"]
    assert [c["slug"] for c in _get(env)["campaigns"]] == ["huracan"]


def test_publishing_a_campaign_with_priorities_shows_it(env):
    _get(env)
    env["client"].patch(f"/v1/campaigns/{env['ids']['private']}", json={"is_public": True})
    assert PRIORITIES_KEY in env["deleted"]
    assert "interna" in [c["slug"] for c in _get(env)["campaigns"]]


# ── Límite de peticiones ──────────────────────────────────────────────────────

def test_the_endpoint_is_rate_limited():
    """El decorador va justo encima de la función, como en las demás lecturas públicas."""
    source = inspect.getsource(dashboard_router)
    block = source.split("def public_priorities(")[0].rsplit("@router.get(", 1)[1]
    assert '"/public/priorities"' in block
    assert "@limiter.limit(" in block
