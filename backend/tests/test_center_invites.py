"""Invitaciones de centro: entrar como voluntario con un enlace o un QR.

Lo que estas pruebas sostienen, en orden de cuánto costaría romperlo:

- **El enlace solo da voluntariado.** Un QR pegado en una puerta lo puede
  fotografiar cualquiera; si diera coordinación, la coordinación sería de quien
  pasara por ahí.
- **No hay cuenta hasta que se gana.** Ni con el formulario enviado ni con el
  correo confirmado si la invitación pide aprobación: quien espera no puede
  iniciar sesión.
- **Un enlace inservible es indistinguible de uno inventado.** Vencido,
  revocado y agotado responden lo mismo que un token que nunca existió.
- **Los usos se gastan al confirmar el correo**, no al enviar el formulario: si
  no, cualquiera agotaría el enlace de un centro sin un solo correo real.
"""

from datetime import datetime, timedelta, timezone
from unittest.mock import MagicMock, patch
from uuid import uuid4

import pytest
from fastapi import HTTPException
from sqlalchemy import create_engine, select
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.ext.compiler import compiles
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.database import Base


@compiles(JSONB, "sqlite")
def _jsonb_as_json(element, compiler, **kw):  # noqa: ANN001, ANN003
    return "JSON"


import app.models  # noqa: E402,F401

from app.legal import CURRENT_TERMS_VERSION  # noqa: E402
from app.models.audit_log import AuditLog  # noqa: E402
from app.models.campaign import Campaign  # noqa: E402
from app.models.center import Center  # noqa: E402
from app.models.center_invite import CenterInvite, CenterJoinRequest  # noqa: E402
from app.models.center_manager import CenterManager  # noqa: E402
from app.models.user import User  # noqa: E402
from app.models.user_campaign import UserCampaign  # noqa: E402
from app.schemas.center_invite import CenterInviteCreate, JoinRequestCreate  # noqa: E402
from app.services.auth_service import AuthService  # noqa: E402
from app.services.center_invite_service import (  # noqa: E402
    CenterInviteService,
    hash_token,
    invite_status,
)

_SVC = "app.services.center_invite_service"
PASSWORD = "segura123"


@pytest.fixture(autouse=True)
def _no_queue():
    with patch(f"{_SVC}.enqueue") as enqueue:
        yield enqueue


@pytest.fixture()
def db():
    engine = create_engine(
        "sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool
    )
    Base.metadata.create_all(engine)
    session = sessionmaker(bind=engine, expire_on_commit=False)()
    try:
        yield session
    finally:
        session.close()
        engine.dispose()


def _user(db, **kw) -> User:
    n = uuid4().hex[:8]
    user = User(email=f"{n}@test.org", username=n, hashed_password="x", **kw)
    db.add(user)
    db.commit()
    return user


@pytest.fixture()
def world(db):
    general = Campaign(name="Donaciones Generales", is_general=True, is_active=True)
    center = Center(name="Centro Uno", country_code="MX")
    other = Center(name="Centro Dos", country_code="MX")
    foreign = Center(name="Centro Tres", country_code="VE")
    db.add_all([general, center, other, foreign])
    db.commit()
    national_mx = _user(db, center_role="national_admin", country_code="MX")
    # La administración nacional opera los centros que tiene asignados (Fase
    # 37): esta lleva los dos de México y no el de Venezuela.
    db.add_all([
        CenterManager(center_id=center.id, user_id=national_mx.id),
        CenterManager(center_id=other.id, user_id=national_mx.id),
    ])
    db.commit()
    return {
        "general": general,
        "center": center,
        "other": other,
        "foreign": foreign,
        "coordinator": _user(db, center_id=center.id, center_role="coordinator"),
        "volunteer": _user(db, center_id=center.id, center_role="volunteer"),
        "national_mx": national_mx,
        "superadmin": _user(db, role="superadmin"),
    }


def _invite(db, world, **kw) -> str:
    data = CenterInviteCreate(**kw)
    _, token, _ = CenterInviteService(db).create_invite(world["center"].id, world["coordinator"], data)
    return token


def _join(db, token, email="nueva@test.org") -> CenterJoinRequest:
    data = JoinRequestCreate(
        token=token,
        full_name="  Nueva   Persona ",
        email=email,
        accepted_terms_version=CURRENT_TERMS_VERSION,
    )
    return CenterInviteService(db).submit(data, MagicMock())


def _confirm_token(enqueue) -> str:
    """El token en claro del último correo de confirmación encolado."""
    calls = [c for c in enqueue.call_args_list if c.args[1] == "send_join_request_confirm_email_task"]
    return calls[-1].args[4]


def _code(exc: pytest.ExceptionInfo) -> str:
    return exc.value.detail["code"]


# ── Quién administra la entrada ──────────────────────────────────────────────

class TestPermissions:
    def test_coordinator_manages_only_their_own_center(self, db, world):
        svc = CenterInviteService(db)
        svc.create_invite(world["center"].id, world["coordinator"], CenterInviteCreate())
        with pytest.raises(HTTPException) as exc:
            svc.create_invite(world["other"].id, world["coordinator"], CenterInviteCreate())
        assert exc.value.status_code == 403

    def test_volunteer_cannot_create_invites(self, db, world):
        with pytest.raises(HTTPException) as exc:
            CenterInviteService(db).create_invite(
                world["center"].id, world["volunteer"], CenterInviteCreate()
            )
        assert exc.value.status_code == 403

    def test_national_admin_is_scoped_to_its_assigned_centers(self, db, world):
        svc = CenterInviteService(db)
        svc.create_invite(world["other"].id, world["national_mx"], CenterInviteCreate())
        with pytest.raises(HTTPException) as exc:
            svc.create_invite(world["foreign"].id, world["national_mx"], CenterInviteCreate())
        assert exc.value.status_code == 403

    def test_superadmin_manages_any_center(self, db, world):
        CenterInviteService(db).create_invite(
            world["foreign"].id, world["superadmin"], CenterInviteCreate()
        )

    def test_inactive_center_cannot_hand_out_links(self, db, world):
        world["center"].is_active = False
        db.commit()
        with pytest.raises(HTTPException) as exc:
            _invite(db, world)
        assert _code(exc) == "CENTER_INACTIVE"


# ── El token ─────────────────────────────────────────────────────────────────

class TestToken:
    def test_only_the_hash_is_stored(self, db, world):
        token = _invite(db, world)
        invite = db.execute(select(CenterInvite)).scalar_one()
        assert invite.token_hash == hash_token(token)
        assert token not in (invite.token_hash, invite.label)

    def test_lookup_shows_only_the_center_name_and_terms(self, db, world):
        token = _invite(db, world, requires_approval=False)
        out = CenterInviteService(db).lookup(token)
        assert set(out) == {"center_name", "requires_approval", "expires_at"}
        assert out["center_name"] == "Centro Uno"
        assert out["requires_approval"] is False

    @pytest.mark.parametrize("breakage", ["unknown", "revoked", "expired", "exhausted"])
    def test_every_unusable_link_answers_like_an_unknown_one(self, db, world, breakage):
        token = _invite(db, world, max_uses=1)
        invite = db.execute(select(CenterInvite)).scalar_one()
        if breakage == "unknown":
            token = "x" * 32
        elif breakage == "revoked":
            CenterInviteService(db).revoke_invite(world["center"].id, invite.id, world["coordinator"])
        elif breakage == "expired":
            invite.expires_at = datetime.now(timezone.utc) - timedelta(minutes=1)
            db.commit()
        else:
            invite.use_count = 1
            db.commit()

        for call in (
            lambda: CenterInviteService(db).lookup(token),
            lambda: _join(db, token),
        ):
            with pytest.raises(HTTPException) as exc:
                call()
            assert exc.value.status_code == 404
            assert _code(exc) == "INVITE_NOT_FOUND"

    def test_status_is_derived(self, db, world):
        _invite(db, world, max_uses=2)
        invite = db.execute(select(CenterInvite)).scalar_one()
        assert invite_status(invite) == "ACTIVE"
        invite.use_count = 2
        assert invite_status(invite) == "EXHAUSTED"


# ── Solicitar y confirmar ────────────────────────────────────────────────────

class TestJoin:
    def test_submitting_creates_no_account(self, db, world):
        _join(db, _invite(db, world))
        assert db.execute(select(User).where(User.email == "nueva@test.org")).first() is None
        request = db.execute(select(CenterJoinRequest)).scalar_one()
        assert request.status == "PENDING_EMAIL"
        assert request.full_name == "Nueva Persona"
        assert request.hashed_password is None, "la contraseña llega al confirmar, no antes"

    def test_existing_account_is_sent_to_sign_in(self, db, world):
        token = _invite(db, world)
        with pytest.raises(HTTPException) as exc:
            _join(db, token, email=world["volunteer"].email)
        assert _code(exc) == "ALREADY_REGISTERED"

    def test_existing_account_is_found_whatever_the_case(self, db, world):
        db.add(User(email="Mixta@Test.org", username="mixta", hashed_password="x"))
        db.commit()
        with pytest.raises(HTTPException) as exc:
            _join(db, _invite(db, world), email="mixta@test.org")
        assert _code(exc) == "ALREADY_REGISTERED"

    def test_outdated_terms_are_refused(self, db, world):
        data = JoinRequestCreate(
            token=_invite(db, world), full_name="Ana", email="ana@test.org",
            accepted_terms_version="0.1",
        )
        with pytest.raises(HTTPException) as exc:
            CenterInviteService(db).submit(data, MagicMock())
        assert _code(exc) == "TERMS_VERSION_MISMATCH"

    def test_resubmitting_unconfirmed_reuses_the_request_and_kills_the_old_link(
        self, db, world, _no_queue
    ):
        token = _invite(db, world)
        _join(db, token)
        first = _confirm_token(_no_queue)
        # Quien reenvía el formulario con el mismo correo no reescribe nada:
        # solo provoca un enlace nuevo al mismo buzón.
        CenterInviteService(db).submit(JoinRequestCreate(
            token=token, full_name="Otra Persona", email="nueva@test.org",
            accepted_terms_version=CURRENT_TERMS_VERSION,
        ), MagicMock())
        assert db.execute(select(CenterJoinRequest)).scalar_one().full_name == "Nueva Persona"
        second = _confirm_token(_no_queue)
        assert db.execute(select(CenterJoinRequest)).scalars().all().__len__() == 1
        with pytest.raises(HTTPException):
            CenterInviteService(db).confirm(first, PASSWORD, MagicMock())
        assert CenterInviteService(db).confirm(second, PASSWORD, MagicMock())["status"] == "PENDING_REVIEW"

    def test_with_approval_confirming_still_creates_no_account(self, db, world, _no_queue):
        _join(db, _invite(db, world))
        out = CenterInviteService(db).confirm(_confirm_token(_no_queue), PASSWORD, MagicMock())
        assert out == {"status": "PENDING_REVIEW", "center_name": "Centro Uno"}
        assert db.execute(select(User).where(User.email == "nueva@test.org")).first() is None
        tasks = [c.args[1] for c in _no_queue.call_args_list]
        assert "send_join_request_notice_task" in tasks

    def test_without_approval_confirming_creates_a_volunteer(self, db, world, _no_queue):
        _join(db, _invite(db, world, requires_approval=False))
        out = CenterInviteService(db).confirm(_confirm_token(_no_queue), PASSWORD, MagicMock())
        assert out["status"] == "APPROVED"
        user = db.execute(select(User).where(User.email == "nueva@test.org")).scalar_one()
        assert user.center_id == world["center"].id
        assert user.center_role == "volunteer"
        assert user.role == "user"
        assert user.is_verified and not user.must_change_password
        assert user.accepted_terms_version == CURRENT_TERMS_VERSION
        assert AuthService.verify_password("segura123", user.hashed_password)
        assert db.execute(
            select(UserCampaign).where(UserCampaign.user_id == user.id)
        ).scalar_one().campaign_id == world["general"].id
        request = db.execute(select(CenterJoinRequest)).scalar_one()
        assert request.hashed_password is None, "el hash no vive en dos lugares"

    def test_an_account_created_meanwhile_stops_the_confirmation(self, db, world, _no_queue):
        _join(db, _invite(db, world, requires_approval=False))
        _user_with_email = User(email="NUEVA@test.org", username="otra", hashed_password="x")
        db.add(_user_with_email)
        db.commit()
        with pytest.raises(HTTPException) as exc:
            CenterInviteService(db).confirm(_confirm_token(_no_queue), PASSWORD, MagicMock())
        assert _code(exc) == "ALREADY_REGISTERED"
        assert db.execute(select(CenterInvite)).scalar_one().use_count == 0

    def test_confirmation_link_is_single_use(self, db, world, _no_queue):
        _join(db, _invite(db, world))
        token = _confirm_token(_no_queue)
        CenterInviteService(db).confirm(token, PASSWORD, MagicMock())
        with pytest.raises(HTTPException) as exc:
            CenterInviteService(db).confirm(token, PASSWORD, MagicMock())
        assert _code(exc) == "INVALID_TOKEN"

    def test_uses_are_spent_on_confirmation_not_on_submission(self, db, world, _no_queue):
        token = _invite(db, world, max_uses=1)
        _join(db, token, email="a@test.org")
        _join(db, token, email="b@test.org")
        confirms = [
            c.args[4] for c in _no_queue.call_args_list
            if c.args[1] == "send_join_request_confirm_email_task"
        ]
        assert CenterInviteService(db).confirm(confirms[0], PASSWORD, MagicMock())["status"] == "PENDING_REVIEW"
        with pytest.raises(HTTPException) as exc:
            CenterInviteService(db).confirm(confirms[1], PASSWORD, MagicMock())
        assert _code(exc) == "INVALID_TOKEN"
        assert db.execute(select(CenterInvite)).scalar_one().use_count == 1

    def test_revoking_stops_requests_already_in_flight(self, db, world, _no_queue):
        token = _invite(db, world)
        _join(db, token)
        invite = db.execute(select(CenterInvite)).scalar_one()
        CenterInviteService(db).revoke_invite(world["center"].id, invite.id, world["coordinator"])
        with pytest.raises(HTTPException) as exc:
            CenterInviteService(db).confirm(_confirm_token(_no_queue), PASSWORD, MagicMock())
        assert _code(exc) == "INVALID_TOKEN"


# ── Revisión ─────────────────────────────────────────────────────────────────

class TestReview:
    def _pending(self, db, world, enqueue) -> CenterJoinRequest:
        _join(db, _invite(db, world))
        CenterInviteService(db).confirm(_confirm_token(enqueue), PASSWORD, MagicMock())
        return db.execute(select(CenterJoinRequest)).scalar_one()

    def test_coordinator_sees_and_approves(self, db, world, _no_queue):
        request = self._pending(db, world, _no_queue)
        svc = CenterInviteService(db)
        assert [r.id for r in svc.list_pending(world["center"].id, world["coordinator"])] == [request.id]
        out = svc.approve(world["center"].id, request.id, world["coordinator"], MagicMock())
        assert out.status == "APPROVED"
        user = db.execute(select(User).where(User.email == "nueva@test.org")).scalar_one()
        assert user.center_role == "volunteer"
        assert out.created_user_id == user.id

    def test_reject_leaves_no_account_and_drops_the_password(self, db, world, _no_queue):
        request = self._pending(db, world, _no_queue)
        out = CenterInviteService(db).reject(
            world["center"].id, request.id, world["coordinator"], "  ", MagicMock()
        )
        assert out.status == "REJECTED" and out.reject_reason is None
        assert out.hashed_password is None
        assert db.execute(select(User).where(User.email == "nueva@test.org")).first() is None

    def test_another_centers_coordinator_cannot_see_or_decide(self, db, world, _no_queue):
        request = self._pending(db, world, _no_queue)
        outsider = _user(db, center_id=world["other"].id, center_role="coordinator")
        svc = CenterInviteService(db)
        with pytest.raises(HTTPException):
            svc.list_pending(world["center"].id, outsider)
        with pytest.raises(HTTPException):
            svc.approve(world["center"].id, request.id, outsider, MagicMock())
        # Ni siquiera pidiéndola por su propio centro.
        with pytest.raises(HTTPException) as exc:
            svc.approve(world["other"].id, request.id, outsider, MagicMock())
        assert _code(exc) == "JOIN_REQUEST_NOT_FOUND"

    def test_a_decided_request_cannot_be_decided_again(self, db, world, _no_queue):
        request = self._pending(db, world, _no_queue)
        svc = CenterInviteService(db)
        svc.approve(world["center"].id, request.id, world["coordinator"], MagicMock())
        with pytest.raises(HTTPException) as exc:
            svc.reject(world["center"].id, request.id, world["coordinator"], None, MagicMock())
        assert _code(exc) == "INVALID_STATE"

    def test_every_step_is_audited(self, db, world, _no_queue):
        request = self._pending(db, world, _no_queue)
        CenterInviteService(db).approve(world["center"].id, request.id, world["coordinator"], MagicMock())
        actions = set(db.execute(select(AuditLog.action)).scalars())
        assert {
            "CENTER_INVITE_CREATED",
            "CENTER_JOIN_REQUESTED",
            "CENTER_JOIN_EMAIL_VERIFIED",
            "CENTER_JOIN_APPROVED",
        } <= actions


# ── Purga ────────────────────────────────────────────────────────────────────

class TestPurge:
    def test_stale_and_closed_requests_go_waiting_ones_stay(self, db, world):
        old = datetime.now(timezone.utc) - timedelta(days=60)
        common = dict(
            center_id=world["center"].id, full_name="X", accepted_terms_version="1",
            accepted_terms_at=old,
        )
        db.add_all([
            CenterJoinRequest(email="a@t.org", status="PENDING_EMAIL", email_sent_at=old, **common),
            CenterJoinRequest(email="b@t.org", status="REJECTED", reviewed_at=old, **common),
            CenterJoinRequest(email="c@t.org", status="APPROVED", reviewed_at=old, **common),
            CenterJoinRequest(email="d@t.org", status="PENDING_REVIEW", email_sent_at=old, **common),
            CenterJoinRequest(email="e@t.org", status="PENDING_EMAIL",
                              email_sent_at=datetime.now(timezone.utc), **common),
        ])
        db.commit()
        assert CenterInviteService.purge(db) == 3
        left = set(db.execute(select(CenterJoinRequest.email)).scalars())
        assert left == {"d@t.org", "e@t.org"}


def test_the_join_link_never_carries_a_role():
    """El esquema no acepta rol: ni por descuido se crea un enlace de coordinación."""
    with pytest.raises(ValueError):
        CenterInviteCreate(center_role="coordinator")


def test_the_password_is_chosen_only_after_proving_the_email():
    """El formulario público no acepta contraseña; la confirmación la exige.

    Si se eligiera antes de probar el correo, cualquiera con un enlace podría
    registrar el correo de otra persona con una contraseña propia.
    """
    from app.schemas.center_invite import JoinRequestConfirmIn

    with pytest.raises(ValueError):
        JoinRequestCreate(
            token="t" * 32, full_name="Ana", email="ana@test.org",
            password=PASSWORD, accepted_terms_version=CURRENT_TERMS_VERSION,
        )
    with pytest.raises(ValueError):
        JoinRequestConfirmIn(token="t" * 32, password="corta")
    assert JoinRequestConfirmIn(token="t" * 32, password=PASSWORD).password == PASSWORD


# ── Enlaces sin vencimiento y reactivación ───────────────────────────────────

class TestLifecycle:
    def test_open_ended_link_never_expires(self, db, world):
        token = _invite(db, world, expires_in_days=None)
        invite = db.execute(select(CenterInvite)).scalar_one()
        assert invite.expires_at is None
        assert invite_status(invite, datetime.now(timezone.utc) + timedelta(days=3650)) == "ACTIVE"
        assert CenterInviteService(db).lookup(token)["expires_at"] is None

    def test_open_ended_link_requires_approval(self, db, world):
        with pytest.raises(HTTPException) as exc:
            _invite(db, world, expires_in_days=None, requires_approval=False)
        assert _code(exc) == "EXPIRY_REQUIRED"

    def test_omitting_the_expiry_keeps_the_default(self, db, world):
        _invite(db, world)
        assert db.execute(select(CenterInvite)).scalar_one().expires_at is not None

    def test_open_ended_link_can_be_used(self, db, world, _no_queue):
        _join(db, _invite(db, world, expires_in_days=None))
        out = CenterInviteService(db).confirm(_confirm_token(_no_queue), PASSWORD, MagicMock())
        assert out["status"] == "PENDING_REVIEW"

    def test_a_paused_link_comes_back_with_the_same_token(self, db, world):
        token = _invite(db, world)
        invite = db.execute(select(CenterInvite)).scalar_one()
        svc = CenterInviteService(db)
        svc.revoke_invite(world["center"].id, invite.id, world["coordinator"])
        with pytest.raises(HTTPException):
            svc.lookup(token)
        out = svc.reactivate_invite(world["center"].id, invite.id, world["coordinator"])
        assert out.revoked_at is None and invite_status(out) == "ACTIVE"
        assert svc.lookup(token)["center_name"] == "Centro Uno"
        actions = set(db.execute(select(AuditLog.action)).scalars())
        assert "CENTER_INVITE_REACTIVATED" in actions

    @pytest.mark.parametrize("why", ["EXHAUSTED", "EXPIRED"])
    def test_used_up_or_expired_links_are_not_reactivated(self, db, world, why):
        _invite(db, world, max_uses=1)
        invite = db.execute(select(CenterInvite)).scalar_one()
        svc = CenterInviteService(db)
        svc.revoke_invite(world["center"].id, invite.id, world["coordinator"])
        if why == "EXHAUSTED":
            invite.use_count = 1
        else:
            invite.expires_at = datetime.now(timezone.utc) - timedelta(days=1)
        db.commit()
        with pytest.raises(HTTPException) as exc:
            svc.reactivate_invite(world["center"].id, invite.id, world["coordinator"])
        assert exc.value.status_code == 409 and _code(exc) == f"INVITE_{why}"
        assert db.execute(select(CenterInvite)).scalar_one().revoked_at is not None

    def test_another_center_cannot_reactivate(self, db, world):
        _invite(db, world)
        invite = db.execute(select(CenterInvite)).scalar_one()
        outsider = _user(db, center_id=world["other"].id, center_role="coordinator")
        with pytest.raises(HTTPException) as exc:
            CenterInviteService(db).reactivate_invite(world["center"].id, invite.id, outsider)
        assert exc.value.status_code == 403


# ── Activar / desactivar miembros ────────────────────────────────────────────

class TestMemberStatus:
    def _svc(self, db):
        from app.services.center_member_service import CenterMemberService
        return CenterMemberService(db)

    def test_coordinator_deactivates_a_volunteer_and_cuts_sessions(self, db, world):
        from app.models.refresh_token import RefreshToken

        vol = world["volunteer"]
        db.add(RefreshToken(user_id=vol.id, token_hash="h1", family_id=uuid4(),
                            expires_at=datetime.now(timezone.utc) + timedelta(days=1)))
        db.commit()
        out = self._svc(db).set_active(world["center"].id, vol.id, world["coordinator"], active=False)
        assert out.is_active is False
        assert db.execute(select(RefreshToken.revoked)).scalar_one() is True
        back = self._svc(db).set_active(world["center"].id, vol.id, world["coordinator"], active=True)
        assert back.is_active is True
        actions = list(db.execute(select(AuditLog.action)).scalars())
        assert "USER_DEACTIVATED" in actions and "USER_ACTIVATED" in actions

    def test_nobody_changes_themselves(self, db, world):
        with pytest.raises(HTTPException) as exc:
            self._svc(db).set_active(
                world["center"].id, world["coordinator"].id, world["coordinator"], active=False
            )
        assert _code(exc) == "CANNOT_CHANGE_SELF"

    def test_coordinators_cannot_remove_each_other(self, db, world):
        peer = _user(db, center_id=world["center"].id, center_role="coordinator")
        with pytest.raises(HTTPException) as exc:
            self._svc(db).set_active(world["center"].id, peer.id, world["coordinator"], active=False)
        assert exc.value.status_code == 403

    def test_national_admin_manages_coordinators_in_its_assigned_centers(self, db, world):
        out = self._svc(db).set_active(
            world["center"].id, world["coordinator"].id, world["national_mx"], active=False
        )
        assert out.is_active is False

    def test_volunteers_cannot_deactivate_anyone(self, db, world):
        other_vol = _user(db, center_id=world["center"].id, center_role="volunteer")
        with pytest.raises(HTTPException) as exc:
            self._svc(db).set_active(world["center"].id, other_vol.id, world["volunteer"], active=False)
        assert exc.value.status_code == 403

    def test_members_of_another_center_look_like_nobody(self, db, world):
        stranger = _user(db, center_id=world["other"].id, center_role="volunteer")
        with pytest.raises(HTTPException) as exc:
            self._svc(db).set_active(world["center"].id, stranger.id, world["coordinator"], active=False)
        assert _code(exc) == "USER_NOT_FOUND"

    def test_platform_accounts_are_out_of_reach(self, db, world):
        platform = _user(db, center_id=world["center"].id, center_role="volunteer", role="admin")
        with pytest.raises(HTTPException) as exc:
            self._svc(db).set_active(world["center"].id, platform.id, world["national_mx"], active=False)
        assert _code(exc) == "USER_NOT_FOUND"


# ── Nadie deshace la decisión de un rol superior ─────────────────────────────

class TestHigherRoleDecisions:
    def _members(self, db):
        from app.services.center_member_service import CenterMemberService
        return CenterMemberService(db)

    def test_coordinator_cannot_reactivate_someone_a_national_admin_disabled(self, db, world):
        vol = world["volunteer"]
        svc = self._members(db)
        svc.set_active(world["center"].id, vol.id, world["national_mx"], active=False)
        assert db.get(User, vol.id).deactivated_by == world["national_mx"].id
        with pytest.raises(HTTPException) as exc:
            svc.set_active(world["center"].id, vol.id, world["coordinator"], active=True)
        assert _code(exc) == "DECIDED_BY_HIGHER_ROLE"
        assert svc.set_active(world["center"].id, vol.id, world["superadmin"], active=True).is_active

    def test_legacy_disable_without_record_is_treated_as_studio(self, db, world):
        vol = world["volunteer"]
        vol.is_active = False
        db.commit()
        with pytest.raises(HTTPException) as exc:
            self._members(db).set_active(world["center"].id, vol.id, world["coordinator"], active=True)
        assert _code(exc) == "DECIDED_BY_HIGHER_ROLE"

    def test_coordinator_undoes_their_own_decision(self, db, world):
        vol = world["volunteer"]
        svc = self._members(db)
        svc.set_active(world["center"].id, vol.id, world["coordinator"], active=False)
        assert svc.set_active(world["center"].id, vol.id, world["coordinator"], active=True).is_active
        assert db.get(User, vol.id).deactivated_by is None

    def test_coordinator_cannot_reactivate_a_link_a_national_admin_turned_off(self, db, world):
        _invite(db, world)
        invite = db.execute(select(CenterInvite)).scalar_one()
        svc = CenterInviteService(db)
        svc.revoke_invite(world["center"].id, invite.id, world["national_mx"])
        with pytest.raises(HTTPException) as exc:
            svc.reactivate_invite(world["center"].id, invite.id, world["coordinator"])
        assert _code(exc) == "DECIDED_BY_HIGHER_ROLE"
        assert svc.reactivate_invite(world["center"].id, invite.id, world["national_mx"]).revoked_at is None

    def test_national_admin_assigned_to_a_center_in_another_country_manages_it(self, db, world):
        """El país ya no decide qué se opera (Fase 37): la asignación sí."""
        db.add(CenterManager(center_id=world["foreign"].id, user_id=world["national_mx"].id))
        db.commit()
        foreign_coord = _user(db, center_id=world["foreign"].id, center_role="coordinator")
        out = self._members(db).set_active(
            world["foreign"].id, foreign_coord.id, world["national_mx"], active=False
        )
        assert out.is_active is False

    def test_national_admin_not_assigned_to_a_center_is_refused(self, db, world):
        foreign_coord = _user(db, center_id=world["foreign"].id, center_role="coordinator")
        with pytest.raises(HTTPException) as exc:
            self._members(db).set_active(
                world["foreign"].id, foreign_coord.id, world["national_mx"], active=False
            )
        assert exc.value.status_code == 403
