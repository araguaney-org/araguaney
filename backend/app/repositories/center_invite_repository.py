from datetime import datetime
from uuid import UUID

from sqlalchemy import delete, func, or_, select, update
from sqlalchemy.orm import Session

from app.models.center_invite import CenterInvite, CenterJoinRequest
from app.repositories.base import TenantRepository


class CenterInviteRepository(TenantRepository[CenterInvite]):

    def __init__(self, db: Session) -> None:
        super().__init__(db)
        self.model = CenterInvite

    def add(self, invite: CenterInvite) -> CenterInvite:
        self.db.add(invite)
        self.db.flush()
        return invite

    def find_by_token_hash(self, token_hash: str) -> CenterInvite | None:
        stmt = select(CenterInvite).where(CenterInvite.token_hash == token_hash)
        return self.db.execute(stmt).scalar_one_or_none()

    def find_in_center(self, invite_id: UUID, center_id: UUID) -> CenterInvite | None:
        stmt = self.scoped(select(CenterInvite).where(CenterInvite.id == invite_id), center_id)
        return self.db.execute(stmt).scalar_one_or_none()

    def list_for_center(self, center_id: UUID) -> list[CenterInvite]:
        stmt = self.scoped(select(CenterInvite), center_id).order_by(CenterInvite.created_at.desc())
        return list(self.db.execute(stmt).scalars().all())

    def consume_use(self, invite_id: UUID, now: datetime) -> bool:
        """Gasta un uso si la invitación sigue utilizable. Atómico.

        Es un solo `UPDATE ... WHERE` y no leer-y-escribir: dos confirmaciones
        simultáneas sobre el último uso disponible no pueden ganar las dos.
        """
        stmt = (
            update(CenterInvite)
            .where(
                CenterInvite.id == invite_id,
                CenterInvite.revoked_at.is_(None),
                or_(CenterInvite.expires_at.is_(None), CenterInvite.expires_at > now),
                or_(
                    CenterInvite.max_uses.is_(None),
                    CenterInvite.use_count < CenterInvite.max_uses,
                ),
            )
            .values(use_count=CenterInvite.use_count + 1)
        )
        return self.db.execute(stmt).rowcount == 1


class CenterJoinRequestRepository(TenantRepository[CenterJoinRequest]):

    def __init__(self, db: Session) -> None:
        super().__init__(db)
        self.model = CenterJoinRequest

    def add(self, request: CenterJoinRequest) -> CenterJoinRequest:
        self.db.add(request)
        self.db.flush()
        return request

    def find_by_token_hash(self, token_hash: str) -> CenterJoinRequest | None:
        stmt = select(CenterJoinRequest).where(
            CenterJoinRequest.email_verify_token_hash == token_hash
        )
        return self.db.execute(stmt).scalar_one_or_none()

    def claim_confirmation(self, request_id: UUID, token_hash: str, now: datetime) -> bool:
        """Marca el correo como probado y gasta el token, solo si sigue vigente.

        Un `UPDATE ... WHERE` y no leer-y-escribir: dos clics simultáneos en el
        mismo enlace no pueden confirmar los dos.
        """
        stmt = (
            update(CenterJoinRequest)
            .where(
                CenterJoinRequest.id == request_id,
                CenterJoinRequest.status == "PENDING_EMAIL",
                CenterJoinRequest.email_verify_token_hash == token_hash,
            )
            .values(email_verify_token_hash=None, email_verified_at=now)
        )
        return self.db.execute(stmt).rowcount == 1

    def find_in_center(self, request_id: UUID, center_id: UUID) -> CenterJoinRequest | None:
        stmt = self.scoped(
            select(CenterJoinRequest).where(CenterJoinRequest.id == request_id), center_id
        )
        return self.db.execute(stmt).scalar_one_or_none()

    def find_open(self, center_id: UUID, email: str) -> CenterJoinRequest | None:
        """La solicitud abierta de este correo para este centro, si existe."""
        stmt = (
            select(CenterJoinRequest)
            .where(
                CenterJoinRequest.center_id == center_id,
                func.lower(CenterJoinRequest.email) == email.strip().lower(),
                CenterJoinRequest.status.in_(("PENDING_EMAIL", "PENDING_REVIEW")),
            )
            .order_by(CenterJoinRequest.created_at.desc())
            .limit(1)
        )
        return self.db.execute(stmt).scalars().first()

    def list_pending_review(self, center_id: UUID) -> list[CenterJoinRequest]:
        stmt = (
            self.scoped(select(CenterJoinRequest), center_id)
            .where(CenterJoinRequest.status == "PENDING_REVIEW")
            .order_by(CenterJoinRequest.email_verified_at.asc())
        )
        return list(self.db.execute(stmt).scalars().all())

    def purge(self, *, unconfirmed_before: datetime, closed_before: datetime) -> int:
        """Borra las solicitudes que ya no tienen por qué existir.

        - Sin confirmar: nunca supimos si el correo era de quien lo escribió.
        - Cerradas (aprobadas o rechazadas): la cuenta, si la hubo, ya existe por
          su lado y la decisión quedó en la auditoría.

        Una solicitud en revisión no se purga: espera a una persona, no al reloj.
        """
        stmt = delete(CenterJoinRequest).where(
            or_(
                (CenterJoinRequest.status == "PENDING_EMAIL")
                & (CenterJoinRequest.email_sent_at < unconfirmed_before),
                CenterJoinRequest.status.in_(("APPROVED", "REJECTED"))
                & (CenterJoinRequest.reviewed_at < closed_before),
            )
        )
        return self.db.execute(stmt).rowcount
