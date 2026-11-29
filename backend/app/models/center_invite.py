"""Invitaciones de centro y las solicitudes que llegan por ellas.

Un centro reparte un enlace (o el QR impreso que lo contiene) y quien lo abre
pide entrar como voluntario. Dos tablas, porque son dos cosas con vidas
distintas:

- `CenterInvite` es el enlace: lo crea la coordinación, vence, puede tener un
  tope de usos y se puede revocar. Del token solo se guarda el hash; el valor
  en claro se muestra una vez, al crearlo.
- `CenterJoinRequest` es la persona que lo usó. **La solicitud es la
  cuarentena**, igual que en las solicitudes de centro: mientras no se confirme
  el correo y, si la invitación lo pide, no la apruebe la coordinación, no
  existe ninguna cuenta. Quien espera no puede iniciar sesión ni ver nada del
  centro, y una solicitud rechazada o abandonada nunca dejó una cuenta vacía
  detrás.

El rol que da una invitación es siempre `volunteer`. No hay columna de rol a
propósito: si existiera, alguien acabaría generando un enlace de coordinación,
y un enlace se reenvía.
"""

import uuid

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    Column,
    DateTime,
    ForeignKey,
    Index,
    Integer,
    String,
    Text,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func

from app.database import Base

JOIN_REQUEST_STATUSES = ("PENDING_EMAIL", "PENDING_REVIEW", "APPROVED", "REJECTED")


class CenterInvite(Base):
    __tablename__ = "center_invites"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    center_id = Column(
        UUID(as_uuid=True), ForeignKey("centers.id", ondelete="CASCADE"), nullable=False
    )
    token_hash = Column(String, nullable=False, unique=True)
    # Nombre que la coordinación le pone para distinguir sus enlaces
    # ("cartel de la entrada", "grupo de WhatsApp del turno noche").
    label = Column(String(120), nullable=True)
    requires_approval = Column(Boolean, nullable=False, server_default="true")
    # NULL: no vence; vale hasta que lo desactiven. Solo se permite con
    # aprobación obligatoria (ver `CenterInviteService.create_invite`).
    expires_at = Column(DateTime(timezone=True), nullable=True)
    max_uses = Column(Integer, nullable=True)
    # Cuenta las solicitudes con correo confirmado, no los envíos del
    # formulario: si contara los envíos, cualquiera podría agotar el enlace sin
    # tener un solo correo real.
    use_count = Column(Integer, nullable=False, server_default="0")
    created_by = Column(
        UUID(as_uuid=True), ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )
    revoked_at = Column(DateTime(timezone=True), nullable=True)
    revoked_by = Column(
        UUID(as_uuid=True), ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )
    created_at = Column(DateTime(timezone=True), nullable=False, server_default=func.now())

    __table_args__ = (
        CheckConstraint("max_uses IS NULL OR max_uses > 0", name="ck_center_invites_max_uses"),
        CheckConstraint("use_count >= 0", name="ck_center_invites_use_count"),
        # Un enlace que no vence y deja entrar sin aprobación sería una puerta
        # abierta para siempre. La regla vive también en la base.
        CheckConstraint(
            "expires_at IS NOT NULL OR requires_approval",
            name="ck_center_invites_open_ended_needs_approval",
        ),
        Index("ix_center_invites_center_id", "center_id"),
    )


class CenterJoinRequest(Base):
    __tablename__ = "center_join_requests"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    center_id = Column(
        UUID(as_uuid=True), ForeignKey("centers.id", ondelete="CASCADE"), nullable=False
    )
    invite_id = Column(
        UUID(as_uuid=True), ForeignKey("center_invites.id", ondelete="SET NULL"), nullable=True
    )

    full_name = Column(String(120), nullable=False)
    email = Column(String(254), nullable=False)
    # Solo el hash. Se borra en cuanto pasa a la cuenta creada o la solicitud
    # se cierra sin cuenta: no tiene por qué vivir en dos lugares.
    hashed_password = Column(String, nullable=True)
    accepted_terms_version = Column(String, nullable=False)
    accepted_terms_at = Column(DateTime(timezone=True), nullable=False)
    # Se copia de la invitación al confirmar el correo, para que cambiarla
    # después no cambie las reglas de una solicitud ya en curso.
    requires_approval = Column(Boolean, nullable=False, server_default="true")

    status = Column(String, nullable=False, server_default="PENDING_EMAIL")
    email_verify_token_hash = Column(String, nullable=True)
    email_sent_at = Column(DateTime(timezone=True), nullable=False, server_default=func.now())
    email_verified_at = Column(DateTime(timezone=True), nullable=True)

    reviewed_by = Column(
        UUID(as_uuid=True), ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )
    reviewed_at = Column(DateTime(timezone=True), nullable=True)
    reject_reason = Column(Text, nullable=True)
    created_user_id = Column(
        UUID(as_uuid=True), ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )

    created_at = Column(DateTime(timezone=True), nullable=False, server_default=func.now())
    updated_at = Column(DateTime(timezone=True), nullable=True, onupdate=func.now())

    __table_args__ = (
        CheckConstraint(
            "status IN ('PENDING_EMAIL', 'PENDING_REVIEW', 'APPROVED', 'REJECTED')",
            name="ck_center_join_requests_status",
        ),
        Index("ix_center_join_requests_center_status", "center_id", "status"),
        Index("ix_center_join_requests_token", "email_verify_token_hash"),
        Index("ix_center_join_requests_email_lower", func.lower(email)),
    )
