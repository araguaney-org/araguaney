"""Invitaciones de centro: un enlace o QR para que el voluntariado entre solo.

Abrir el registro libre se descartó: centros falsos con la marca, datos de
donantes a la vista de cualquiera, cuentas vacías, abuso del correo saliente.
El registro de centros ya es público con aprobación (Fase 14); lo que faltaba
era la entrada de voluntarios a un centro que **ya existe**, sin que la
coordinación capture los correos uno por uno.

Las reglas que sostienen el diseño:

1. **El rol es siempre `volunteer`.** No es un parámetro de la invitación. Un
   enlace se reenvía, se fotografía, se publica en un grupo; si pudiera dar
   coordinación, la coordinación de un centro sería de quien encontrara el QR.
2. **La solicitud es la cuarentena.** La cuenta nace al confirmar el correo y,
   si la invitación lo pide (el valor por defecto), al aprobarla la
   coordinación. Antes de eso no hay sesión posible ni nada del centro a la
   vista.
3. **Un enlace que no sirve responde igual que uno que no existe.** Vencido,
   revocado, agotado o inventado: el mismo 404. Distinguirlos le diría a quien
   prueba tokens cuáles existieron.
4. **Del token solo se guarda el hash.** Se enseña una vez, al crearlo. Quien
   pierda el enlace lo revoca y genera otro; nadie, ni con acceso a la base,
   puede reconstruir uno vigente.
"""

import hashlib
import re
import secrets
from datetime import datetime, timedelta, timezone
from uuid import UUID

from fastapi import BackgroundTasks
from sqlalchemy.exc import IntegrityError

from app.arq_pool import enqueue
from app.config import settings
from app.legal import CURRENT_TERMS_VERSION
from app.models.center import Center
from app.models.center_invite import CenterInvite, CenterJoinRequest
from app.models.user import User
from app.repositories.audit_repository import AuditRepository
from app.repositories.campaign_repository import CampaignRepository
from app.repositories.center_invite_repository import (
    CenterInviteRepository,
    CenterJoinRequestRepository,
)
from app.repositories.center_repository import CenterRepository
from app.repositories.user_campaign_repository import UserCampaignRepository
from app.repositories.user_repository import UserRepository
from app.schemas.center_invite import CenterInviteCreate, JoinRequestCreate
from app.services.auth_service import AuthService
from app.services.base import BaseService
from app.services.center_scope import ensure_can_undo, managed_center
from app.utils.errors import api_error

# Plazos de conservación de las solicitudes. Los declara el aviso de
# privacidad: cambiarlos aquí es cambiar lo que se le prometió a la gente.
UNCONFIRMED_RETENTION = timedelta(days=7)
CLOSED_RETENTION = timedelta(days=30)

_JOIN_ROLE = "volunteer"


def hash_token(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


def invite_status(invite: CenterInvite, now: datetime | None = None) -> str:
    now = now or datetime.now(timezone.utc)
    if invite.revoked_at is not None:
        return "REVOKED"
    if invite.expires_at is not None and _aware(invite.expires_at) <= now:
        return "EXPIRED"
    if invite.max_uses is not None and invite.use_count >= invite.max_uses:
        return "EXHAUSTED"
    return "ACTIVE"


def join_url(token: str) -> str:
    site_url = settings.frontend_url.split(",")[0].strip().rstrip("/")
    return f"{site_url}/unirse?t={token}"


def _aware(value: datetime) -> datetime:
    # SQLite (las pruebas) devuelve fechas sin zona; Postgres, con zona.
    return value if value.tzinfo else value.replace(tzinfo=timezone.utc)


def _invite_not_found():
    return api_error(
        "INVITE_NOT_FOUND",
        "This invitation link is not valid",
        status_code=404,
    )


def _username_base(email: str) -> str:
    return re.sub(r"[^a-z0-9]+", "", email.split("@")[0].lower())[:20] or "voluntario"


class CenterInviteService(BaseService):

    # ── Permisos ─────────────────────────────────────────────────────────────

    def _managed_center(self, center_id: UUID, actor: User) -> Center:
        return managed_center(self.db, center_id, actor)

    # ── Invitaciones (coordinación) ──────────────────────────────────────────

    def create_invite(
        self, center_id: UUID, actor: User, data: CenterInviteCreate
    ) -> tuple[CenterInvite, str, str]:
        """La invitación, su token en claro (única vez que existe) y el nombre
        del centro, que va impreso junto al QR."""
        center = self._managed_center(center_id, actor)
        if not center.is_active:
            raise api_error("CENTER_INACTIVE", "This center is not active", status_code=409)

        if data.expires_in_days is None and not data.requires_approval:
            raise api_error(
                "EXPIRY_REQUIRED",
                "A link without approval must have an expiry date",
                field="expires_in_days",
            )

        raw_token = secrets.token_urlsafe(24)
        expires_at = (
            datetime.now(timezone.utc) + timedelta(days=data.expires_in_days)
            if data.expires_in_days is not None
            else None
        )
        invite = CenterInviteRepository(self.db).add(CenterInvite(
            center_id=center.id,
            token_hash=hash_token(raw_token),
            label=data.label,
            requires_approval=data.requires_approval,
            expires_at=expires_at,
            max_uses=data.max_uses,
            created_by=actor.id,
        ))
        AuditRepository(self.db).log(
            "CENTER_INVITE_CREATED",
            "center_invite",
            user_id=actor.id,
            entity_id=str(invite.id),
            extra={
                "center_id": str(center.id),
                "requires_approval": invite.requires_approval,
                "max_uses": invite.max_uses,
                "expires_at": invite.expires_at.isoformat() if invite.expires_at else None,
            },
        )
        self.db.commit()
        self.db.refresh(invite)
        return invite, raw_token, center.name

    def list_invites(self, center_id: UUID, actor: User) -> list[CenterInvite]:
        center = self._managed_center(center_id, actor)
        return CenterInviteRepository(self.db).list_for_center(center.id)

    def revoke_invite(self, center_id: UUID, invite_id: UUID, actor: User) -> CenterInvite:
        center = self._managed_center(center_id, actor)
        invite = CenterInviteRepository(self.db).find_in_center(invite_id, center.id)
        if invite is None:
            raise _invite_not_found()
        if invite.revoked_at is None:
            invite.revoked_at = datetime.now(timezone.utc)
            invite.revoked_by = actor.id
            AuditRepository(self.db).log(
                "CENTER_INVITE_REVOKED",
                "center_invite",
                user_id=actor.id,
                entity_id=str(invite.id),
                extra={"center_id": str(center.id)},
            )
            self.db.commit()
            self.db.refresh(invite)
        return invite

    def reactivate_invite(self, center_id: UUID, invite_id: UUID, actor: User) -> CenterInvite:
        """Vuelve a activar un enlace desactivado: el mismo token, el mismo QR.

        Desactivar es una pausa, no un borrado; el cartel impreso sigue pegado
        en la puerta. Lo que no se reactiva es lo que dejó de servir por otra
        razón: un enlace vencido o agotado se reemplaza por uno nuevo.
        """
        center = self._managed_center(center_id, actor)
        if not center.is_active:
            raise api_error("CENTER_INACTIVE", "This center is not active", status_code=409)
        invite = CenterInviteRepository(self.db).find_in_center(invite_id, center.id)
        if invite is None:
            raise _invite_not_found()
        if invite.revoked_at is None:
            return invite
        # Nadie deshace lo que desactivó un rol superior. Si la cuenta que lo
        # desactivó ya no existe (`revoked_by` quedó en NULL), no hay a quién
        # deferir y decide quien administra el centro.
        if invite.revoked_by is not None:
            ensure_can_undo(actor, UserRepository(self.db).find_by_id(invite.revoked_by))
        invite.revoked_at = None
        invite.revoked_by = None
        status = invite_status(invite)
        if status != "ACTIVE":
            self.db.rollback()
            raise api_error(
                f"INVITE_{status}",
                f"This link is {status.lower()} and cannot be reactivated",
                status_code=409,
            )
        AuditRepository(self.db).log(
            "CENTER_INVITE_REACTIVATED",
            "center_invite",
            user_id=actor.id,
            entity_id=str(invite.id),
            extra={"center_id": str(center.id)},
        )
        self.db.commit()
        self.db.refresh(invite)
        return invite

    # ── Flujo público ────────────────────────────────────────────────────────

    def _usable_invite(self, token: str) -> tuple[CenterInvite, Center]:
        invite = CenterInviteRepository(self.db).find_by_token_hash(hash_token(token))
        if invite is None or invite_status(invite) != "ACTIVE":
            raise _invite_not_found()
        center = CenterRepository(self.db).find_by_id(invite.center_id)
        if center is None or not center.is_active:
            raise _invite_not_found()
        return invite, center

    def lookup(self, token: str) -> dict:
        invite, center = self._usable_invite(token)
        return {
            "center_name": center.name,
            "requires_approval": invite.requires_approval,
            "expires_at": _aware(invite.expires_at) if invite.expires_at else None,
        }

    def submit(self, data: JoinRequestCreate, background_tasks: BackgroundTasks) -> CenterJoinRequest:
        invite, center = self._usable_invite(data.token)

        if data.accepted_terms_version != CURRENT_TERMS_VERSION:
            raise api_error(
                "TERMS_VERSION_MISMATCH",
                "Los documentos legales se actualizaron. Recarga la página e intenta de nuevo.",
                status_code=409,
            )
        if UserRepository(self.db).email_exists(data.email):
            raise api_error(
                "ALREADY_REGISTERED",
                "This email already has an account — sign in instead",
                field="email",
            )

        repo = CenterJoinRequestRepository(self.db)
        raw_token = secrets.token_urlsafe(32)
        now = datetime.now(timezone.utc)
        existing = repo.find_open(center.id, data.email)
        if existing is not None and existing.status == "PENDING_REVIEW":
            raise api_error(
                "JOIN_REQUEST_PENDING",
                "There is already a request for this email waiting for the center's approval",
                field="email",
                status_code=409,
            )

        if existing is not None:
            # Sin confirmar todavía: quien vuelve a llenar el formulario casi
            # siempre perdió el primer correo. Solo se manda un enlace nuevo al
            # mismo buzón; los datos de la solicitud no se tocan, para que nadie
            # pueda reescribir la de otra persona con solo saber su correo.
            request = existing
            request.email_verify_token_hash = hash_token(raw_token)
            request.email_sent_at = now
        else:
            request = repo.add(CenterJoinRequest(
                center_id=center.id,
                invite_id=invite.id,
                full_name=data.full_name,
                email=data.email,
                accepted_terms_version=data.accepted_terms_version,
                accepted_terms_at=now,
                requires_approval=invite.requires_approval,
                status="PENDING_EMAIL",
                email_verify_token_hash=hash_token(raw_token),
                email_sent_at=now,
            ))

        AuditRepository(self.db).log(
            "CENTER_JOIN_REQUESTED",
            "center_join_request",
            entity_id=str(request.id),
            extra={"center_id": str(center.id), "invite_id": str(invite.id)},
        )
        self.db.commit()
        enqueue(
            background_tasks,
            "send_join_request_confirm_email_task",
            request.email,
            center.name,
            raw_token,
        )
        return request

    def confirm(self, token: str, password: str, background_tasks: BackgroundTasks) -> dict:
        """Prueba el correo y fija la contraseña, en el mismo paso.

        La contraseña se elige aquí y no en el formulario público a propósito:
        solo quien abrió el buzón llega a este punto. Si se eligiera antes,
        cualquiera con un enlace del centro podría escribir el correo de otra
        persona con una contraseña propia y, en cuanto esa persona confirmara,
        tendría la llave de su cuenta.
        """
        invalid = api_error("INVALID_TOKEN", "Invalid or expired confirmation link", status_code=400)
        repo = CenterJoinRequestRepository(self.db)
        token_hash = hash_token(token)
        request = repo.find_by_token_hash(token_hash)
        if request is None or request.status != "PENDING_EMAIL":
            raise invalid
        center = CenterRepository(self.db).find_by_id(request.center_id)
        if center is None or not center.is_active:
            raise invalid
        if UserRepository(self.db).email_exists(request.email):
            # Alguien creó una cuenta con este correo mientras la solicitud
            # esperaba. No se cierra en silencio: la persona ya puede entrar.
            raise api_error(
                "ALREADY_REGISTERED",
                "This email already has an account — sign in instead",
                status_code=409,
            )

        now = datetime.now(timezone.utc)
        # El token se reclama con un UPDATE condicional: dos clics simultáneos
        # en el mismo enlace no pueden pasar los dos.
        if not repo.claim_confirmation(request.id, token_hash, now):
            raise invalid
        # El uso se gasta aquí, con el correo ya probado. Si el enlace se revocó
        # o se agotó mientras la persona abría su correo, la solicitud no entra.
        if request.invite_id is None or not CenterInviteRepository(self.db).consume_use(
            request.invite_id, now
        ):
            self.db.rollback()
            raise invalid

        self.db.refresh(request)
        request.hashed_password = AuthService.hash_password(password)
        invite = self.db.get(CenterInvite, request.invite_id)
        request.requires_approval = bool(invite.requires_approval) if invite else True

        audit = AuditRepository(self.db)
        audit.log(
            "CENTER_JOIN_EMAIL_VERIFIED",
            "center_join_request",
            entity_id=str(request.id),
            extra={"center_id": str(center.id)},
        )

        if request.requires_approval:
            request.status = "PENDING_REVIEW"
            self.db.commit()
            enqueue(
                background_tasks,
                "send_join_request_notice_task",
                str(request.id),
            )
            return {"status": request.status, "center_name": center.name}

        user = self._create_account(request, center, approved_by=None)
        request.status = "APPROVED"
        request.reviewed_at = now
        audit.log(
            "CENTER_JOIN_APPROVED",
            "center_join_request",
            entity_id=str(request.id),
            extra={"center_id": str(center.id), "user_id": str(user.id), "automatic": True},
        )
        self._commit_account()
        enqueue(background_tasks, "send_join_request_approved_email_task", user.email, center.name)
        return {"status": request.status, "center_name": center.name}

    # ── Revisión (coordinación) ──────────────────────────────────────────────

    def list_pending(self, center_id: UUID, actor: User) -> list[CenterJoinRequest]:
        center = self._managed_center(center_id, actor)
        return CenterJoinRequestRepository(self.db).list_pending_review(center.id)

    def _reviewable(self, center_id: UUID, request_id: UUID, actor: User) -> tuple[CenterJoinRequest, Center]:
        center = self._managed_center(center_id, actor)
        request = CenterJoinRequestRepository(self.db).find_in_center(request_id, center.id)
        if request is None:
            raise api_error("JOIN_REQUEST_NOT_FOUND", "Join request not found", status_code=404)
        if request.status != "PENDING_REVIEW":
            raise api_error(
                "INVALID_STATE",
                f"Join request is {request.status}, not pending review",
                status_code=409,
            )
        return request, center

    def approve(
        self, center_id: UUID, request_id: UUID, actor: User, background_tasks: BackgroundTasks
    ) -> CenterJoinRequest:
        request, center = self._reviewable(center_id, request_id, actor)
        if not center.is_active:
            raise api_error("CENTER_INACTIVE", "This center is not active", status_code=409)
        if UserRepository(self.db).email_exists(request.email):
            raise api_error(
                "EMAIL_TAKEN",
                "This email already has an account",
                field="email",
                status_code=409,
            )

        user = self._create_account(request, center, approved_by=actor)
        request.status = "APPROVED"
        request.reviewed_by = actor.id
        request.reviewed_at = datetime.now(timezone.utc)
        AuditRepository(self.db).log(
            "CENTER_JOIN_APPROVED",
            "center_join_request",
            user_id=actor.id,
            entity_id=str(request.id),
            extra={"center_id": str(center.id), "user_id": str(user.id), "automatic": False},
        )
        self._commit_account()
        enqueue(background_tasks, "send_join_request_approved_email_task", user.email, center.name)
        self.db.refresh(request)
        return request

    def reject(
        self,
        center_id: UUID,
        request_id: UUID,
        actor: User,
        reason: str | None,
        background_tasks: BackgroundTasks,
    ) -> CenterJoinRequest:
        request, center = self._reviewable(center_id, request_id, actor)
        request.status = "REJECTED"
        request.reviewed_by = actor.id
        request.reviewed_at = datetime.now(timezone.utc)
        request.reject_reason = (reason or "").strip() or None
        request.hashed_password = None
        AuditRepository(self.db).log(
            "CENTER_JOIN_REJECTED",
            "center_join_request",
            user_id=actor.id,
            entity_id=str(request.id),
            extra={"center_id": str(center.id)},
        )
        self.db.commit()
        enqueue(
            background_tasks,
            "send_join_request_rejected_email_task",
            request.email,
            center.name,
            request.reject_reason,
        )
        self.db.refresh(request)
        return request

    # ── Piezas comunes ───────────────────────────────────────────────────────

    def _create_account(
        self, request: CenterJoinRequest, center: Center, approved_by: User | None
    ) -> User:
        user_repo = UserRepository(self.db)
        user = self._add_user(user_repo, User(
            email=request.email,
            username=self._unique_username(user_repo, _username_base(request.email)),
            full_name=request.full_name,
            hashed_password=request.hashed_password,
            # El correo se probó con el doble opt-in y la contraseña la eligió
            # la propia persona: no hay clave temporal que obligar a cambiar.
            is_verified=True,
            must_change_password=False,
            center_id=center.id,
            center_role=_JOIN_ROLE,
            country_code=center.country_code,
            accepted_terms_at=request.accepted_terms_at,
            accepted_terms_version=request.accepted_terms_version,
        ))
        general = CampaignRepository(self.db).find_general()
        if general:
            UserCampaignRepository(self.db).assign(
                user.id, general.id, assigned_by_id=approved_by.id if approved_by else None
            )
        request.created_user_id = user.id
        request.hashed_password = None
        return user

    def _add_user(self, user_repo: UserRepository, user: User) -> User:
        try:
            return user_repo.add(user)
        except IntegrityError:
            self.db.rollback()
            raise api_error(
                "EMAIL_TAKEN", "This email already has an account", status_code=409
            ) from None

    def _commit_account(self) -> None:
        """Confirma la cuenta nueva; una carrera por el mismo correo o el mismo
        nombre de usuario sale como 409 y no como 500."""
        try:
            self.db.commit()
        except IntegrityError:
            self.db.rollback()
            raise api_error(
                "EMAIL_TAKEN",
                "This email already has an account",
                status_code=409,
            ) from None

    @staticmethod
    def _unique_username(user_repo: UserRepository, base: str) -> str:
        username = base
        i = 1
        while user_repo.username_exists(username):
            username = f"{base}{i}"
            i += 1
        return username

    @staticmethod
    def purge(db) -> int:
        now = datetime.now(timezone.utc)
        deleted = CenterJoinRequestRepository(db).purge(
            unconfirmed_before=now - UNCONFIRMED_RETENTION,
            closed_before=now - CLOSED_RETENTION,
        )
        db.commit()
        return deleted
