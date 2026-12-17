"""La ficha pública de una campaña dice a dónde llevar la donación.

Lista los centros que participan en la campaña (con al menos una recepción en
ella o con alguien de su equipo como miembro), solo con nombre, estado y país.
Nunca domicilio, contacto, razón social ni identificación fiscal: eso es dato
de operación del centro, no de la página pública.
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
from app.models.center import Center  # noqa: E402
from app.models.intake import Intake  # noqa: E402
from app.models.user import User  # noqa: E402
from app.models.user_campaign import UserCampaign  # noqa: E402
from app.repositories.center_repository import CenterRepository  # noqa: E402
from app.schemas.center import CenterUpdate  # noqa: E402
from app.services.center_service import CenterService  # noqa: E402
from app.utils import cache  # noqa: E402
from app.utils.rate_limit import limiter  # noqa: E402

limiter.enabled = False


def _center(name: str, *, country: str | None = "MX", state: str | None = None, **extra) -> Center:
    # `is_active` explícito: el `server_default` de texto no es booleano en SQLite.
    extra.setdefault("is_active", True)
    return Center(
        name=name, country_code=country, state_name=state,
        address="Calle Privada 123", contact_name="Persona de contacto",
        contact_email="contacto@example.invalid", contact_phone="+52 000 000 0000",
        legal_name="Razón Social A.C.", tax_id="XAXX010101000",
        **extra,
    )


@pytest.fixture
def world(monkeypatch):
    engine = create_engine(
        "sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool
    )
    Base.metadata.create_all(engine)
    Sessions = sessionmaker(bind=engine, autoflush=False, autocommit=False, expire_on_commit=False)

    db = Sessions()
    campaign = Campaign(name="Terremoto", slug="terremoto", is_active=True, is_public=True, is_general=False)
    other = Campaign(name="Huracán", slug="huracan", is_active=True, is_public=True, is_general=False)
    db.add_all([campaign, other])

    centers = {
        "by_intake": _center("Centro Zeta", state="Jalisco"),
        "by_member": _center("Centro Alfa", state="Jalisco"),
        "both": _center("Centro Beta", country="US", state="Texas"),
        "demo": _center("Centro Demo", is_demo=True),
        "inactive": _center("Centro Cerrado", is_active=False),
        "other_campaign": _center("Centro de Otra Campaña"),
        "idle": _center("Centro Sin Campaña"),
        "no_state": _center("Centro Nacional", state=None),
    }
    db.add_all(centers.values())
    db.flush()

    def intake(center: Center, camp: Campaign) -> None:
        db.add(Intake(center_id=center.id, campaign_id=camp.id))

    def member(center: Center, camp: Campaign, n: int = 0) -> None:
        user = User(
            email=f"{center.id.hex[:8]}{n}@test.local", username=f"u{center.id.hex[:8]}{n}",
            hashed_password="x", role="user", center_role="volunteer", center_id=center.id,
        )
        db.add(user)
        db.flush()
        db.add(UserCampaign(user_id=user.id, campaign_id=camp.id))

    intake(centers["by_intake"], campaign)
    intake(centers["by_intake"], campaign)
    member(centers["by_member"], campaign)
    # Dos vías y varias filas por vía: debe salir una sola vez.
    intake(centers["both"], campaign)
    intake(centers["both"], campaign)
    member(centers["both"], campaign, 1)
    member(centers["both"], campaign, 2)
    intake(centers["demo"], campaign)
    member(centers["demo"], campaign)
    intake(centers["inactive"], campaign)
    intake(centers["other_campaign"], other)
    member(centers["other_campaign"], other)
    member(centers["no_state"], campaign)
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
    yield {
        "client": TestClient(app), "sessions": Sessions, "campaign": campaign.id,
        "centers": {k: c.id for k, c in centers.items()},
    }
    app.dependency_overrides.pop(get_db, None)
    Base.metadata.drop_all(engine)
    engine.dispose()


def _page_centers(world) -> list[dict]:
    response = world["client"].get("/v1/public/campaigns/terremoto")
    assert response.status_code == 200
    return response.json()["centers"]


def test_lists_participating_centers_ordered_by_country_state_name(world):
    names = [c["name"] for c in _page_centers(world)]
    # MX antes que US; dentro de MX, Jalisco antes que sin estado; luego por nombre.
    assert names == ["Centro Alfa", "Centro Zeta", "Centro Nacional", "Centro Beta"]


def test_a_center_with_an_intake_takes_part(world):
    assert "Centro Zeta" in {c["name"] for c in _page_centers(world)}


def test_a_center_with_a_member_takes_part(world):
    assert "Centro Alfa" in {c["name"] for c in _page_centers(world)}


def test_each_center_appears_once(world):
    names = [c["name"] for c in _page_centers(world)]
    assert names.count("Centro Beta") == 1
    assert names.count("Centro Zeta") == 1


def test_demo_inactive_and_unrelated_centers_are_left_out(world):
    names = {c["name"] for c in _page_centers(world)}
    assert names.isdisjoint({
        "Centro Demo", "Centro Cerrado", "Centro de Otra Campaña", "Centro Sin Campaña",
    })


def test_only_name_state_and_country_are_public(world):
    centers = _page_centers(world)
    assert centers
    for center in centers:
        assert set(center) == {"name", "state_name", "country_code"}
    beta = next(c for c in centers if c["name"] == "Centro Beta")
    assert beta == {"name": "Centro Beta", "state_name": "Texas", "country_code": "US"}
    body = world["client"].get("/v1/public/campaigns/terremoto").text
    for private in ("Calle Privada", "contacto@example.invalid", "Razón Social", "XAXX010101000",
                    "Persona de contacto", "+52 000"):
        assert private not in body


def test_a_campaign_without_centers_returns_an_empty_list(world):
    db = world["sessions"]()
    db.add(Campaign(name="Nueva", slug="nueva", is_active=True, is_public=True, is_general=False))
    db.commit()
    db.close()
    response = world["client"].get("/v1/public/campaigns/nueva")
    assert response.status_code == 200
    assert response.json()["centers"] == []


def test_the_repository_returns_the_same_set(world):
    db = world["sessions"]()
    rows = CenterRepository(db).find_public_for_campaign(world["campaign"])
    db.close()
    assert [r.name for r in rows] == ["Centro Alfa", "Centro Zeta", "Centro Nacional", "Centro Beta"]


@pytest.mark.parametrize("change", [
    {"name": "Nuevo nombre"}, {"state_name": "Nuevo León"}, {"country_code": "CO"}, {"is_active": False},
])
def test_a_public_field_change_clears_the_campaign_pages(world, monkeypatch, change):
    deleted: list[str] = []
    monkeypatch.setattr(cache, "delete", lambda key: deleted.append(key))
    db = world["sessions"]()
    CenterService(db).update_center(world["centers"]["by_intake"], CenterUpdate(**change))
    db.close()
    assert "public:campaign:terremoto" in deleted
    assert "public:campaign:huracan" in deleted


def test_a_private_field_change_leaves_the_cache_alone(world, monkeypatch):
    deleted: list[str] = []
    monkeypatch.setattr(cache, "delete", lambda key: deleted.append(key))
    db = world["sessions"]()
    CenterService(db).update_center(world["centers"]["by_intake"], CenterUpdate(address="Otra calle 1"))
    db.close()
    assert deleted == []
