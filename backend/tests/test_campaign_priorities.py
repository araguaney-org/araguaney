"""Prioridades por campaña: qué urge, qué se recibe y qué ya sobra.

La ficha pública de una campaña enseñaba solo lo ya reunido, y se leía al
revés: parecía la lista de lo que falta. Las prioridades lo dicen de frente,
sin metas numéricas (nadie puede sostener "faltan 300 frascos"). Estas pruebas
fijan el modelo, quién las cambia, la regla de la campaña general, el orden de
la ficha y que la caché pública se vacíe al cambiarlas.
"""

import os

os.environ.setdefault("DATABASE_URL", "postgresql://test:test@localhost/test")
os.environ.setdefault("SECRET_KEY", "test-secret-key-for-unit-tests-only-32-chars")
os.environ.setdefault("FRONTEND_URL", "http://localhost:3000")

import uuid  # noqa: E402

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402
from sqlalchemy import create_engine, select  # noqa: E402
from sqlalchemy.dialects.postgresql import JSONB  # noqa: E402
from sqlalchemy.exc import IntegrityError  # noqa: E402
from sqlalchemy.ext.compiler import compiles  # noqa: E402
from sqlalchemy.orm import sessionmaker  # noqa: E402
from sqlalchemy.pool import StaticPool  # noqa: E402


@compiles(JSONB, "sqlite")
def _jsonb_as_json(element, compiler, **kw):  # noqa: ANN001, ANN003
    return "JSON"


from app.database import Base, get_db  # noqa: E402
from app.dependencies import get_current_user  # noqa: E402
from app.main import app  # noqa: E402
from app.models.audit_log import AuditLog  # noqa: E402
from app.models.campaign import Campaign  # noqa: E402
from app.models.campaign_priority import CampaignPriority  # noqa: E402
from app.models.product_type import ProductType  # noqa: E402
from app.models.user import User  # noqa: E402
from app.utils import cache  # noqa: E402
from app.utils.rate_limit import limiter  # noqa: E402

limiter.enabled = False

ADMIN_ID = uuid.uuid4()


def _user(center_role: str) -> User:
    return User(
        id=ADMIN_ID if center_role == "national_admin" else uuid.uuid4(),
        email=f"{center_role}@example.test",
        username=center_role,
        role="user",
        center_role=center_role,
        center_id=None if center_role == "national_admin" else uuid.uuid4(),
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
    db.add(User(
        id=ADMIN_ID, email="admin@example.test", username="admin", hashed_password="x",
        role="user", center_role="national_admin",
    ))
    campaign = Campaign(name="Terremoto", slug="terremoto", is_active=True, is_public=True, is_general=False)
    other = Campaign(name="Huracán", slug="huracan", is_active=True, is_public=True, is_general=False)
    general = Campaign(name="Donaciones Generales", slug="donaciones-generales", is_active=True, is_general=True)
    db.add_all([campaign, other, general])
    db.flush()
    insulin = ProductType(category="MEDICINE", display_name="Insulina")
    amoxicillin = ProductType(category="MEDICINE", display_name="Amoxicilina")
    rope = ProductType(category="TOOL", display_name="Cuerda")
    foreign = ProductType(category="FOOD", display_name="Exclusivo Huracán", campaign_id=other.id)
    db.add_all([insulin, amoxicillin, rope, foreign])
    db.commit()
    ids = {
        "campaign": campaign.id, "other": other.id, "general": general.id,
        "insulin": insulin.id, "amoxicillin": amoxicillin.id, "rope": rope.id, "foreign": foreign.id,
    }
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

    current = {"user": _user("national_admin")}
    app.dependency_overrides[get_db] = override_get_db
    app.dependency_overrides[get_current_user] = lambda: current["user"]
    yield {
        "client": TestClient(app), "sessions": Sessions, "ids": ids,
        "deleted": deleted, "current": current,
    }
    app.dependency_overrides.pop(get_db, None)
    app.dependency_overrides.pop(get_current_user, None)
    Base.metadata.drop_all(engine)
    engine.dispose()


def _put(env, campaign_key: str = "campaign", **body):
    campaign_id = env["ids"][campaign_key]
    return env["client"].put(f"/v1/campaigns/{campaign_id}/priorities", json=body)


def _public(env, slug: str = "terremoto") -> list[dict]:
    response = env["client"].get(f"/v1/public/campaigns/{slug}")
    assert response.status_code == 200, response.text
    return response.json()["priorities"]


# ── Modelo ────────────────────────────────────────────────────────────────────

def test_level_outside_the_three_values_is_rejected_by_the_database(env):
    db = env["sessions"]()
    db.add(CampaignPriority(campaign_id=env["ids"]["campaign"], category="FOOD", level="MAYBE"))
    with pytest.raises(IntegrityError):
        db.commit()
    db.close()


def test_unknown_category_is_rejected_by_the_database(env):
    db = env["sessions"]()
    db.add(CampaignPriority(campaign_id=env["ids"]["campaign"], category="TOYS", level="URGENT"))
    with pytest.raises(IntegrityError):
        db.commit()
    db.close()


def test_two_category_rows_for_the_same_campaign_collide(env):
    db = env["sessions"]()
    db.add(CampaignPriority(campaign_id=env["ids"]["campaign"], category="FOOD", level="URGENT"))
    db.add(CampaignPriority(campaign_id=env["ids"]["campaign"], category="FOOD", level="ENOUGH"))
    with pytest.raises(IntegrityError):
        db.commit()
    db.close()


def test_two_rows_for_the_same_product_collide(env):
    db = env["sessions"]()
    for level in ("URGENT", "ENOUGH"):
        db.add(CampaignPriority(
            campaign_id=env["ids"]["campaign"], category="MEDICINE",
            product_type_id=env["ids"]["insulin"], level=level,
        ))
    with pytest.raises(IntegrityError):
        db.commit()
    db.close()


def test_a_category_row_and_its_products_coexist(env):
    db = env["sessions"]()
    campaign_id = env["ids"]["campaign"]
    db.add_all([
        CampaignPriority(campaign_id=campaign_id, category="MEDICINE", level="ACCEPTED"),
        CampaignPriority(campaign_id=campaign_id, category="MEDICINE", product_type_id=env["ids"]["insulin"], level="URGENT"),
        CampaignPriority(campaign_id=campaign_id, category="MEDICINE", product_type_id=env["ids"]["amoxicillin"], level="ENOUGH"),
    ])
    db.commit()
    assert len(db.execute(select(CampaignPriority)).scalars().all()) == 3
    db.close()


# ── Alta, cambio y borrado ────────────────────────────────────────────────────

def test_put_creates_then_updates_the_same_row(env):
    first = _put(env, category="FOOD", level="URGENT", note="Enlatados")
    assert first.status_code == 200, first.text
    second = _put(env, category="FOOD", level="ENOUGH")
    assert second.status_code == 200
    assert second.json()["id"] == first.json()["id"]
    assert second.json()["level"] == "ENOUGH"
    assert second.json()["note"] is None

    listed = env["client"].get(f"/v1/campaigns/{env['ids']['campaign']}/priorities").json()
    assert len(listed) == 1


def test_the_editor_read_is_never_cached(env):
    """El editor relee justo después de guardar; una copia en el camino le
    enseñaría el nivel anterior al recargar."""
    _put(env, category="FOOD", level="URGENT")
    _put(env, category="FOOD", level="ENOUGH")
    response = env["client"].get(f"/v1/campaigns/{env['ids']['campaign']}/priorities")
    assert response.headers["cache-control"] == "no-store"
    assert response.json()[0]["level"] == "ENOUGH"


def test_put_records_who_changed_it(env):
    _put(env, category="WATER", level="URGENT")
    db = env["sessions"]()
    row = db.execute(select(CampaignPriority)).scalar_one()
    assert row.updated_by == ADMIN_ID
    db.close()


def test_a_product_row_carries_its_display_name(env):
    response = _put(env, category="MEDICINE", product_type_id=str(env["ids"]["insulin"]), level="URGENT")
    assert response.status_code == 200, response.text
    assert response.json()["product_display_name"] == "Insulina"


def test_product_from_another_category_is_rejected(env):
    response = _put(env, category="FOOD", product_type_id=str(env["ids"]["insulin"]), level="URGENT")
    assert response.status_code == 422
    assert response.json()["error"]["code"] == "CATEGORY_MISMATCH"


def test_product_exclusive_to_another_campaign_is_rejected(env):
    response = _put(env, category="FOOD", product_type_id=str(env["ids"]["foreign"]), level="URGENT")
    assert response.status_code == 422
    assert response.json()["error"]["code"] == "PRODUCT_NOT_FOUND"


def test_unknown_level_is_rejected_by_the_contract(env):
    assert _put(env, category="FOOD", level="MAYBE").status_code == 422


def test_note_is_stripped_of_html_and_capped(env):
    response = _put(env, category="FOOD", level="URGENT", note="<b>Sin vidrio</b>")
    assert response.json()["note"] == "Sin vidrio"
    assert _put(env, category="FOOD", level="URGENT", note="x" * 141).status_code == 422


def test_delete_removes_the_row(env):
    created = _put(env, category="FOOD", level="URGENT").json()
    campaign_id = env["ids"]["campaign"]
    response = env["client"].delete(f"/v1/campaigns/{campaign_id}/priorities/{created['id']}")
    assert response.status_code == 200
    assert response.json() == {"ok": True}
    assert env["client"].get(f"/v1/campaigns/{campaign_id}/priorities").json() == []


def test_delete_through_another_campaign_is_not_found(env):
    created = _put(env, category="FOOD", level="URGENT").json()
    response = env["client"].delete(f"/v1/campaigns/{env['ids']['other']}/priorities/{created['id']}")
    assert response.status_code == 404


def test_changes_are_audited(env):
    created = _put(env, category="FOOD", level="URGENT").json()
    env["client"].delete(f"/v1/campaigns/{env['ids']['campaign']}/priorities/{created['id']}")
    db = env["sessions"]()
    actions = [a.action for a in db.execute(select(AuditLog).order_by(AuditLog.created_at)).scalars()]
    assert actions == ["CAMPAIGN_PRIORITY_SET", "CAMPAIGN_PRIORITY_CLEARED"]
    db.close()


# ── Quién y dónde ─────────────────────────────────────────────────────────────

@pytest.mark.parametrize("role", ["coordinator", "volunteer"])
def test_only_the_national_admin_manages_priorities(env, role):
    env["current"]["user"] = _user(role)
    campaign_id = env["ids"]["campaign"]
    assert env["client"].get(f"/v1/campaigns/{campaign_id}/priorities").status_code == 403
    assert _put(env, category="FOOD", level="URGENT").status_code == 403


def test_the_general_campaign_has_no_priorities(env):
    response = _put(env, "general", category="FOOD", level="URGENT")
    assert response.status_code == 422
    assert response.json()["error"]["code"] == "PROTECTED_CAMPAIGN"


def test_unknown_campaign_is_not_found(env):
    response = env["client"].put(
        f"/v1/campaigns/{uuid.uuid4()}/priorities", json={"category": "FOOD", "level": "URGENT"},
    )
    assert response.status_code == 404


# ── Ficha pública ─────────────────────────────────────────────────────────────

def test_public_page_without_priorities_sends_an_empty_list(env):
    assert _public(env) == []


def test_public_priorities_are_ordered_by_level_then_category(env):
    insulin = str(env["ids"]["insulin"])
    _put(env, category="TOOL", level="ENOUGH")
    _put(env, category="WATER", level="URGENT", note="Garrafones")
    _put(env, category="MEDICINE", product_type_id=insulin, level="URGENT")
    _put(env, category="MEDICINE", level="URGENT")
    _put(env, category="FOOD", level="ACCEPTED")

    assert _public(env) == [
        {"category": "MEDICINE", "product_display_name": None, "level": "URGENT", "note": None},
        {"category": "MEDICINE", "product_display_name": "Insulina", "level": "URGENT", "note": None},
        {"category": "WATER", "product_display_name": None, "level": "URGENT", "note": "Garrafones"},
        {"category": "FOOD", "product_display_name": None, "level": "ACCEPTED", "note": None},
        {"category": "TOOL", "product_display_name": None, "level": "ENOUGH", "note": None},
    ]


def test_priorities_of_one_campaign_never_show_on_another(env):
    _put(env, category="FOOD", level="URGENT")
    assert _public(env, "huracan") == []


def test_changing_a_priority_clears_the_campaign_page_cache(env):
    created = _put(env, category="FOOD", level="URGENT").json()
    # La ficha de la campaña y el agregado de `/necesidades` enseñan prioridades.
    page_keys = ["public:priorities", "public:campaign:terremoto"]
    assert env["deleted"] == page_keys
    env["client"].delete(f"/v1/campaigns/{env['ids']['campaign']}/priorities/{created['id']}")
    assert env["deleted"] == page_keys * 2


def test_a_failed_change_leaves_the_cache_alone(env):
    _put(env, category="FOOD", product_type_id=str(env["ids"]["insulin"]), level="URGENT")
    assert env["deleted"] == []
