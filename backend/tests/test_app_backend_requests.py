"""Peticiones de la app nativa antes de la 1.6.0 (#6, #9, #10, #11, #12, #13).

Cada una es aditiva en /v1. Lo que estas pruebas cuidan es que ninguna abra más
de lo que pide:

- El filtro por centro **estrecha** la vista de quien ve todo; nunca amplía la
  de quien tiene centro.
- El nombre de quien dona lo ve el centro que eligió o el que recibe, no
  cualquier centro que abra el código, y nunca la ficha pública.
- El nombre de quien hizo un evento sale en el panel, no en la ficha pública
  del QR, y nunca con su correo.
"""

import os
import uuid
from datetime import datetime, timezone
from types import SimpleNamespace
from unittest.mock import MagicMock

os.environ.setdefault("DATABASE_URL", "postgresql://test:test@localhost/test")
os.environ.setdefault("SECRET_KEY", "test-secret-key-for-unit-tests-only-32-chars")
os.environ.setdefault("FRONTEND_URL", "http://localhost:3000")

import pytest  # noqa: E402
from fastapi import HTTPException  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402
from pydantic import ValidationError  # noqa: E402
from sqlalchemy import create_engine  # noqa: E402
from sqlalchemy.dialects.postgresql import JSONB  # noqa: E402
from sqlalchemy.ext.compiler import compiles  # noqa: E402
from sqlalchemy.orm import sessionmaker  # noqa: E402
from sqlalchemy.pool import StaticPool  # noqa: E402


@compiles(JSONB, "sqlite")
def _jsonb_as_json(element, compiler, **kw):  # noqa: ANN001, ANN003
    return "JSON"


from app.database import Base, get_db  # noqa: E402
from app.dependencies import get_current_user, list_center_scope  # noqa: E402
from app.main import app  # noqa: E402
from app.models.audit_log import AuditLog  # noqa: E402
from app.models.user import User  # noqa: E402
from app.repositories.audit_repository import AuditRepository  # noqa: E402
from app.schemas.qr_ficha import OperationalEventOut, QrEventOut, with_actor_names  # noqa: E402
from app.schemas.studio import RequestMatchOut  # noqa: E402
from app.utils.rate_limit import limiter  # noqa: E402

limiter.enabled = False

CENTER_A = uuid.uuid4()
CENTER_B = uuid.uuid4()


@pytest.fixture
def sessions():
    engine = create_engine(
        "sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool
    )
    Base.metadata.create_all(engine)
    yield sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)
    app.dependency_overrides.clear()
    engine.dispose()


# ── #9: filtro por centro ────────────────────────────────────────────────────

class TestCenterFilter:
    def test_narrows_the_view_of_whoever_sees_every_center(self):
        assert list_center_scope(center_id=CENTER_B, scope=None) == CENTER_B

    def test_never_widens_the_view_of_someone_with_a_center(self):
        # Una coordinación que nombra otro centro sigue viendo el suyo.
        assert list_center_scope(center_id=CENTER_B, scope=CENTER_A) == CENTER_A

    def test_without_filter_nothing_changes(self):
        assert list_center_scope(center_id=None, scope=None) is None
        assert list_center_scope(center_id=None, scope=CENTER_A) == CENTER_A

    @pytest.mark.parametrize("path", ["/v1/boxes", "/v1/pallets", "/v1/shipments", "/v1/intakes"])
    def test_every_list_declares_the_filter(self, path):
        params = app.openapi()["paths"][path]["get"]["parameters"]
        assert "center_id" in {p["name"] for p in params}


# ── #6: código propio para quien no participa en un hilo ─────────────────────

def test_non_participants_get_their_own_code():
    from app.services.thread_service import ThreadService

    svc = ThreadService.__new__(ThreadService)
    svc.repo = MagicMock()
    svc.repo.is_participant.return_value = False
    thread = SimpleNamespace(id=uuid.uuid4(), thread_type="PRIVATE", campaign_id=None)
    with pytest.raises(HTTPException) as exc:
        svc._access_guard(thread, SimpleNamespace(id=uuid.uuid4()))
    assert exc.value.status_code == 403
    assert exc.value.detail["code"] == "NOT_THREAD_PARTICIPANT"


# ── #10: quien anunció la donación ───────────────────────────────────────────

def _donation(donor, intended=CENTER_A, received=None):
    from app.models.donation import Donation

    d = Donation(intended_center_id=intended, received_center_id=received)
    d.donor = donor
    return d


class TestDonorName:
    def _donor(self, **kw):
        from app.models.donor import Donor

        base = dict(first_name="Ana", last_name="Pérez", email="ana@x.org", phone="555")
        base.update(kw)
        return Donor(**base)

    def test_person_shows_full_name_only(self):
        assert _donation(self._donor()).donor_name == "Ana Pérez"

    def test_company_shows_legal_name_and_who_delivers(self):
        d = _donation(self._donor(legal_name="Farmacias del Sur", donor_type="moral"))
        assert d.donor_name == "Farmacias del Sur (Ana Pérez)"

    def test_purged_donor_has_no_name(self):
        assert _donation(self._donor(first_name="", last_name="")).donor_name is None

    def test_only_the_choosing_or_receiving_center_sees_it(self):
        from app.routers.donation import _sees_donor

        d = _donation(self._donor(), intended=CENTER_A)
        assert _sees_donor(SimpleNamespace(center_role="coordinator", center_id=CENTER_A), d)
        assert not _sees_donor(SimpleNamespace(center_role="coordinator", center_id=CENTER_B), d)
        assert _sees_donor(SimpleNamespace(center_role="national_admin", center_id=None), d)
        received = _donation(self._donor(), intended=CENTER_A, received=CENTER_B)
        assert _sees_donor(SimpleNamespace(center_role="volunteer", center_id=CENTER_B), received)

    def test_the_donor_facing_schemas_never_carry_the_name(self):
        from app.schemas.donation import DonationCenterOut, DonationOut, DonationPublicOut

        assert "donor_name" in DonationCenterOut.model_fields
        assert "donor_name" not in DonationOut.model_fields
        assert "donor_name" not in DonationPublicOut.model_fields


# ── #11: quién hizo cada evento, y la auditoría por entidad ──────────────────

class TestActorNames:
    def test_events_carry_the_display_name_never_the_email(self, sessions):
        db = sessions()
        ana = User(email="ana@x.org", username="ana", full_name="Ana Pérez", hashed_password="x")
        beto = User(email="beto@x.org", username="beto", hashed_password="x")
        db.add_all([ana, beto])
        db.commit()
        now = datetime.now(timezone.utc)
        events = [
            SimpleNamespace(from_status="DRAFT", to_status="SEALED", note=None, ts=now, user_id=ana.id),
            SimpleNamespace(from_status=None, to_status="DRAFT", note=None, ts=now, user_id=beto.id),
            SimpleNamespace(from_status="SEALED", to_status="SHIPPED", note=None, ts=now, user_id=None),
        ]
        out = with_actor_names(db, events)
        assert [e.actor_name for e in out] == ["Ana Pérez", "beto", None]
        assert "ana@x.org" not in str([e.model_dump() for e in out])

    def test_the_public_qr_event_has_no_actor(self):
        assert "actor_name" not in QrEventOut.model_fields
        assert "actor_name" in OperationalEventOut.model_fields

    def test_audit_filters_by_entity_id(self, sessions):
        db = sessions()
        target = str(uuid.uuid4())
        db.add_all([
            AuditLog(action="BOX_SEALED", entity_type="box", entity_id=target),
            AuditLog(action="BOX_SEALED", entity_type="box", entity_id=str(uuid.uuid4())),
        ])
        db.commit()
        items, total = AuditRepository(db).list(entity_id=target)
        assert total == 1 and items[0].entity_id == target


# ── #12: búsqueda en usuarios de Studio ──────────────────────────────────────

def test_studio_user_search_matches_name_username_and_email(sessions):
    db = sessions()
    admin = User(email="root@x.org", username="root", hashed_password="x", role="superadmin")
    db.add_all([
        admin,
        User(email="maria@centro.org", username="mlopez", full_name="María López", hashed_password="x"),
        User(email="otro@x.org", username="otro", full_name="Otro", hashed_password="x"),
        User(email="raro@x.org", username="a_b", full_name="Raro", hashed_password="x"),
    ])
    db.commit()

    def override_db():
        s = sessions()
        try:
            yield s
        finally:
            s.close()

    app.dependency_overrides[get_db] = override_db
    app.dependency_overrides[get_current_user] = lambda: admin
    client = TestClient(app)

    def usernames(q):
        r = client.get("/v1/studio/users", params={"q": q})
        assert r.status_code == 200, r.text
        return {u["username"] for u in r.json()}

    assert usernames("maría") == {"mlopez"}
    assert usernames("MLOP") == {"mlopez"}
    assert usernames("centro.org") == {"mlopez"}
    # Un comodín de SQL en la búsqueda se busca literal.
    assert usernames("a_b") == {"a_b"}
    assert usernames("%") == set()


# ── #13: esquema de las coincidencias ────────────────────────────────────────

def test_request_matches_have_a_declared_shape():
    ok = RequestMatchOut(category="MEDICINE", total_units=120, box_count=4)
    assert ok.model_dump() == {"category": "MEDICINE", "total_units": 120, "box_count": 4}
    with pytest.raises(ValidationError):
        RequestMatchOut(category="MEDICINE", total_units=1, box_count=1, extra="x")
    schema = app.openapi()["paths"]["/v1/requests/{request_id}/matches"]["get"]["responses"]["200"]
    assert "RequestMatchOut" in str(schema)


# ── Revisión: una cuenta de centro sin centro no ve todo ─────────────────────

@pytest.mark.parametrize("role", ["volunteer", "coordinator"])
def test_a_center_account_without_a_center_sees_nothing(role):
    from app.dependencies import tenant_scope

    orphan = SimpleNamespace(center_role=role, center_id=None)
    with pytest.raises(HTTPException) as exc:
        tenant_scope(orphan)
    assert exc.value.status_code == 403
    assert exc.value.detail["code"] == "NO_CENTER_ASSIGNED"


def test_platform_and_national_scopes_are_unchanged():
    from app.dependencies import tenant_scope

    assert tenant_scope(SimpleNamespace(center_role="national_admin", center_id=None)) is None
    assert tenant_scope(SimpleNamespace(center_role=None, center_id=None)) is None
    assert tenant_scope(SimpleNamespace(center_role="volunteer", center_id=CENTER_A)) == CENTER_A
