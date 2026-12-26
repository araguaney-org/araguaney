"""Centros de demostración: existen, operan y no cuentan.

Un centro de pruebas con datos de verdad sirve para capturas y para el video de
demostración, pero sus cajas no son ayuda real. Sin esta marca, las 96 cajas de
un centro de QA eran todo el inventario que el panel público "qué falta" le
enseñaba al mundo.

Lo que estas pruebas fijan son las dos mitades de la regla:

1. Toda cifra que **cruza centros** (panel público, agregado nacional,
   reportes sin centro, lista pública de centros) deja fuera a los de
   demostración.
2. La vista **de un centro** sobre sí mismo no cambia: la coordinación del
   centro de demostración sigue viendo todo lo suyo, porque el centro tiene que
   seguir sirviendo para demostrar.

Y que marcarlo sea cosa de la plataforma, quede en la bitácora y no deje el
panel público mostrando la cifra vieja hasta que venza la caché.
"""

import os
import uuid
from datetime import date, timedelta
from pathlib import Path

os.environ.setdefault("DATABASE_URL", "postgresql://test:test@localhost/test")
os.environ.setdefault("SECRET_KEY", "test-secret-key-for-unit-tests-only-32-chars")
os.environ.setdefault("FRONTEND_URL", "http://localhost:3000")

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, select
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.ext.compiler import compiles
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool


@compiles(JSONB, "sqlite")
def _jsonb_as_json(element, compiler, **kw):  # noqa: ANN001, ANN003
    return "JSON"


from app.database import Base, get_db  # noqa: E402
from app.dependencies import get_current_user  # noqa: E402
from app.main import app  # noqa: E402
from app.models.audit_log import AuditLog  # noqa: E402
from app.models.box import Box  # noqa: E402
from app.models.campaign import Campaign  # noqa: E402
from app.models.center import Center  # noqa: E402
from app.models.intake import Intake  # noqa: E402
from app.models.product_type import ProductType  # noqa: E402
from app.models.shipment import Shipment  # noqa: E402
from app.models.user import User  # noqa: E402
from app.repositories.aggregate_repository import AggregateRepository  # noqa: E402
from app.repositories.report_repository import ReportRepository  # noqa: E402
from app.utils import cache  # noqa: E402
from app.utils.rate_limit import limiter  # noqa: E402

limiter.enabled = False

# Cantidades distintas por centro para que cada suma delate de dónde salió.
_REAL_UNITS = 10
_DEMO_UNITS = 1000


@pytest.fixture
def world():
    engine = create_engine(
        "sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool
    )
    Base.metadata.create_all(engine)
    Sessions = sessionmaker(bind=engine, autoflush=False, autocommit=False, expire_on_commit=False)

    db = Sessions()
    real = Center(name="Centro Real", country_code="MX", is_active=True)
    demo = Center(name="Centro de Pruebas", country_code="US", is_active=True, is_demo=True)
    db.add_all([real, demo])
    db.flush()

    campaign = Campaign(name="Terremoto", slug="terremoto", is_active=True, is_public=True, is_general=False)
    db.add(campaign)
    medicine = ProductType(category="MEDICINE", display_name="Ibuprofeno 400 mg",
                           inn_name="ibuprofen", strength="400 mg", form="tablet")
    food = ProductType(category="FOOD", display_name="Arroz")
    db.add_all([medicine, food])
    db.flush()

    for center, units in ((real, _REAL_UNITS), (demo, _DEMO_UNITS)):
        intake = Intake(center_id=center.id, campaign_id=campaign.id)
        db.add(intake)
        db.flush()
        for pt in (medicine, food):
            db.add(Box(
                code=f"BX-{uuid.uuid4().hex[:8].upper()}", center_id=center.id,
                product_type_id=pt.id, intake_id=intake.id, quantity=units,
                unit="pieza", status="SEALED", weight_kg=units,
            ))
        db.add(Shipment(center_id=center.id, campaign_id=campaign.id, status="SHIPPED"))

    users = {
        "superadmin": User(email="sa@test.local", username="sa", hashed_password="x", role="superadmin"),
        "national_admin": User(email="na@test.local", username="na", hashed_password="x",
                               role="user", center_role="national_admin"),
        "coordinator": User(email="co@test.local", username="co", hashed_password="x",
                            role="user", center_role="coordinator", center_id=demo.id),
    }
    db.add_all(users.values())
    db.commit()
    ids = {
        "real": real.id, "demo": demo.id, "campaign": campaign.id,
        **{k: u.id for k, u in users.items()},
    }
    db.close()

    def override_get_db():
        session = Sessions()
        try:
            yield session
        finally:
            session.close()

    app.dependency_overrides[get_db] = override_get_db

    def as_user(key: str):
        session = Sessions()
        user = session.get(User, ids[key])
        app.dependency_overrides[get_current_user] = lambda: user

    yield {"client": TestClient(app), "sessions": Sessions, "ids": ids, "as_user": as_user}

    app.dependency_overrides.pop(get_db, None)
    app.dependency_overrides.pop(get_current_user, None)
    Base.metadata.drop_all(engine)
    engine.dispose()


def _units(rows: list[dict], key: str = "total_units") -> int:
    return sum(r[key] for r in rows)


# ── La columna ───────────────────────────────────────────────────────────────

def test_a_new_center_is_not_demo_by_default(world):
    db = world["sessions"]()
    center = Center(name="Nuevo")
    db.add(center)
    db.commit()
    db.refresh(center)
    assert center.is_demo is False


def test_the_migration_adds_the_column_false_by_default():
    """Los centros que ya existen quedan reales: nadie se vuelve demo solo."""
    versions = Path(__file__).resolve().parent.parent / "alembic" / "versions"
    migration = next(versions.glob("054_*.py")).read_text()
    assert 'down_revision = "053"' in migration
    assert "is_demo" in migration
    assert 'server_default="false"' in migration or "server_default=sa.false()" in migration
    assert "def downgrade" in migration and "drop_column" in migration


# ── Lo público ───────────────────────────────────────────────────────────────

def test_public_needs_ignores_demo_stock(world):
    # La ruta pública ya no publica inventario (Fase 35); la regla de dejar fuera
    # la demo vive en el repositorio y se verifica ahí.
    response = world["client"].get("/v1/public/needs")
    assert response.status_code == 200
    assert response.json()["by_category"] == []
    repo = AggregateRepository(world["sessions"]())
    assert _units(repo.needed_by_category()) == 2 * _REAL_UNITS


def test_public_campaign_needs_ignore_demo_stock(world):
    response = world["client"].get("/v1/public/campaigns/terremoto")
    assert response.status_code == 200
    assert response.json()["by_category"] == []
    repo = AggregateRepository(world["sessions"]())
    campaign_id = world["ids"]["campaign"]
    assert _units(repo.needed_by_category(campaign_id=campaign_id)) == 2 * _REAL_UNITS


def test_public_center_list_does_not_offer_demo_centers(world):
    response = world["client"].get("/v1/public/centers")
    assert response.status_code == 200
    names = {c["name"] for c in response.json()}
    assert names == {"Centro Real"}


# ── El agregado nacional ─────────────────────────────────────────────────────

def test_national_aggregates_exclude_demo(world):
    db = world["sessions"]()
    repo = AggregateRepository(db)

    assert _units(repo.stock_by_category()) == 2 * _REAL_UNITS
    assert {r["center_name"] for r in repo.stock_by_center()} == {"Centro Real"}
    assert _units(repo.stock_by_inn()) == _REAL_UNITS

    totals = repo.summary_totals()
    assert totals["total_boxes_sealed"] == 2
    assert totals["total_units_sealed"] == 2 * _REAL_UNITS
    assert totals["total_intakes"] == 1
    assert totals["total_shipments_sent"] == 1
    assert totals["active_centers"] == 1

    weight = repo.weight_by_campaign()
    assert weight[0]["total_kg"] == 2 * _REAL_UNITS


def test_the_demo_center_still_sees_itself(world):
    """La coordinación del centro de demostración ve todo lo suyo."""
    db = world["sessions"]()
    repo = AggregateRepository(db)
    demo = world["ids"]["demo"]

    assert _units(repo.stock_by_category(center_id=demo)) == 2 * _DEMO_UNITS
    assert _units(repo.stock_by_center(center_id=demo)) == 2 * _DEMO_UNITS
    totals = repo.summary_totals(center_id=demo)
    assert totals["total_units_sealed"] == 2 * _DEMO_UNITS
    assert totals["total_shipments_sent"] == 1
    assert repo.weight_by_campaign(center_id=demo)[0]["total_kg"] == 2 * _DEMO_UNITS


def test_the_dashboard_endpoint_scopes_both_ways(world):
    world["as_user"]("national_admin")
    national = world["client"].get("/v1/dashboard/national").json()
    assert national["totals"]["total_units_sealed"] == 2 * _REAL_UNITS

    world["as_user"]("coordinator")
    own = world["client"].get("/v1/dashboard/national").json()
    assert own["totals"]["total_units_sealed"] == 2 * _DEMO_UNITS


def test_a_campaign_with_only_demo_stock_still_lists_with_zero(world):
    """Excluir no es esconder la campaña: se ve, con cero kilos reales."""
    db = world["sessions"]()
    db.query(Box).filter(Box.center_id == world["ids"]["real"]).delete()
    db.commit()
    weight = AggregateRepository(db).weight_by_campaign()
    assert len(weight) == 1
    assert weight[0]["total_kg"] == 0


# ── Reportes ─────────────────────────────────────────────────────────────────

def test_reports_without_center_exclude_demo(world):
    db = world["sessions"]()
    repo = ReportRepository(db)
    campaign = world["ids"]["campaign"]
    start, end = date.today() - timedelta(days=2), date.today() + timedelta(days=1)

    summary = repo.summary(campaign, None, start, end)
    assert summary["total_boxes"] == 2
    assert summary["total_units"] == 2 * _REAL_UNITS
    assert summary["total_intakes"] == 1
    assert summary["total_shipments"] == 1
    assert summary["active_centers"] == 1

    assert sum(d["total"] for d in repo.activity(campaign, None, start, end)) == 2
    assert _units(repo.by_category(campaign, None, start, end), "unit_count") == 2 * _REAL_UNITS
    assert {r["center_name"] for r in repo.by_center(campaign, None, start, end)} == {"Centro Real"}
    assert {r["country_code"] for r in repo.countries(campaign, None, start, end)} == {"MX"}
    assert {r["center_name"] for r in repo.export_rows(campaign, None, start, end)} == {"Centro Real"}


def test_reports_for_the_demo_center_include_its_data(world):
    db = world["sessions"]()
    repo = ReportRepository(db)
    campaign, demo = world["ids"]["campaign"], world["ids"]["demo"]
    start, end = date.today() - timedelta(days=2), date.today() + timedelta(days=1)

    summary = repo.summary(campaign, demo, start, end)
    assert summary["total_units"] == 2 * _DEMO_UNITS
    assert summary["total_shipments"] == 1
    assert _units(repo.by_category(campaign, demo, start, end), "unit_count") == 2 * _DEMO_UNITS


# ── Studio: quién lo marca ───────────────────────────────────────────────────

@pytest.mark.parametrize("role", ["national_admin", "coordinator"])
def test_only_the_platform_can_mark_a_demo_center(world, role):
    world["as_user"](role)
    real = world["ids"]["real"]
    response = world["client"].patch(f"/v1/studio/centers/{real}", json={"is_demo": True})
    assert response.status_code == 403
    assert world["client"].get("/v1/studio/centers").status_code == 403


def test_the_studio_lists_centers_with_the_flag_and_counts(world):
    world["as_user"]("superadmin")
    response = world["client"].get("/v1/studio/centers")
    assert response.status_code == 200
    by_name = {c["name"]: c for c in response.json()}
    assert by_name["Centro de Pruebas"]["is_demo"] is True
    assert by_name["Centro Real"]["is_demo"] is False
    assert by_name["Centro de Pruebas"]["sealed_boxes"] == 2
    assert by_name["Centro de Pruebas"]["users"] == 1
    assert by_name["Centro Real"]["country_code"] == "MX"


def test_marking_a_center_toggles_audits_and_clears_public_cache(world, monkeypatch):
    deleted: list[str] = []
    monkeypatch.setattr(cache, "delete", lambda key: deleted.append(key))

    world["as_user"]("superadmin")
    real = world["ids"]["real"]
    response = world["client"].patch(f"/v1/studio/centers/{real}", json={"is_demo": True})
    assert response.status_code == 200
    assert response.json()["is_demo"] is True

    db = world["sessions"]()
    assert db.get(Center, real).is_demo is True
    entry = db.execute(
        select(AuditLog).where(AuditLog.action == "CENTER_DEMO_UPDATED")
    ).scalar_one()
    assert entry.entity_type == "center"
    assert entry.entity_id == str(real)
    assert entry.user_id == world["ids"]["superadmin"]
    assert entry.extra == {"before": {"is_demo": False}, "after": {"is_demo": True}}

    assert "public:needs" in deleted
    assert "public:campaign:terremoto" in deleted
    assert "dashboard:national:all" in deleted

    # Y el panel público ya no cuenta a ninguno de los dos.
    assert world["client"].get("/v1/public/needs").json()["by_category"] == []


def test_unmarking_brings_the_center_back(world):
    world["as_user"]("superadmin")
    demo = world["ids"]["demo"]
    response = world["client"].patch(f"/v1/studio/centers/{demo}", json={"is_demo": False})
    assert response.status_code == 200
    rows = AggregateRepository(world["sessions"]()).needed_by_category()
    assert _units(rows) == 2 * (_REAL_UNITS + _DEMO_UNITS)


def test_marking_an_unknown_center_is_404(world):
    world["as_user"]("superadmin")
    response = world["client"].patch(f"/v1/studio/centers/{uuid.uuid4()}", json={"is_demo": True})
    assert response.status_code == 404


def test_the_patch_only_accepts_the_flag(world):
    """La plataforma marca la demo aquí; el resto del centro se edita donde siempre."""
    world["as_user"]("superadmin")
    real = world["ids"]["real"]
    response = world["client"].patch(f"/v1/studio/centers/{real}", json={"is_demo": True, "name": "x"})
    assert response.status_code == 422


def test_national_admin_cannot_set_demo_through_the_center_form(world):
    """`PATCH /v1/centers` es de la administración nacional y no acepta la marca."""
    world["as_user"]("national_admin")
    real = world["ids"]["real"]
    response = world["client"].patch(f"/v1/centers/{real}", json={"is_demo": True})
    assert response.status_code == 422


def test_center_out_exposes_the_flag_for_the_badge(world):
    world["as_user"]("national_admin")
    response = world["client"].get("/v1/centers", params={"country_code": "US"})
    assert response.status_code == 200
    assert response.json()[0]["is_demo"] is True


# ── Donaciones en línea ──────────────────────────────────────────────────────

def _donation_payload(center_id) -> dict:
    return {
        "donor": {"donor_type": "fisica", "first_name": "Ana", "last_name": "Rios",
                  "email": f"ana-{uuid.uuid4().hex[:6]}@example.com"},
        "intended_center_id": str(center_id),
        "items": [{"free_text": "20 latas de atun", "quantity": 20, "unit": "latas"}],
        "terms_accepted": True,
    }


def _submit_donation(world, center_id):
    from unittest.mock import patch

    with patch("app.services.donation_service.enqueue"):
        return world["client"].post("/v1/public/donations", json=_donation_payload(center_id))


def test_a_donation_cannot_target_a_demo_center(world):
    """El formulario ya no lo ofrece; esto cierra la petición armada a mano."""
    response = _submit_donation(world, world["ids"]["demo"])
    assert response.status_code == 422
    assert "CENTER_NOT_AVAILABLE" in response.text


def test_a_donation_cannot_target_an_unknown_or_inactive_center(world):
    """Antes un id inventado llegaba hasta la llave foránea y respondía 500."""
    assert _submit_donation(world, uuid.uuid4()).status_code == 422

    db = world["sessions"]()
    db.get(Center, world["ids"]["real"]).is_active = False
    db.commit()
    db.close()
    assert _submit_donation(world, world["ids"]["real"]).status_code == 422


def test_a_donation_to_a_real_center_is_accepted(world):
    from app.models.donation import Donation

    response = _submit_donation(world, world["ids"]["real"])
    assert response.status_code == 202
    db = world["sessions"]()
    assert db.execute(select(Donation.intended_center_id)).scalar_one() == world["ids"]["real"]
    db.close()
