import re
from datetime import datetime
from uuid import UUID

from pydantic import Field, field_validator

from app.schemas._base import StrictModel, StrictORMModel
from app.schemas.auth import UserCreate

_EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")

# Cuánto puede vivir un enlace. Un QR impreso en la puerta de un centro dura lo
# que dure la emergencia, pero un enlace eterno es uno que nadie recuerda
# haber repartido: el tope obliga a renovarlo.
INVITE_MAX_DAYS = 180
INVITE_DEFAULT_DAYS = 30


# ── Coordinación ─────────────────────────────────────────────────────────────

class CenterInviteCreate(StrictModel):
    label: str | None = Field(default=None, max_length=120)
    # `null` explícito: el enlace no vence (exige `requires_approval`). Omitido:
    # el valor por defecto, para que un cliente que no conoce la opción siga
    # creando enlaces con fecha.
    expires_in_days: int | None = Field(default=INVITE_DEFAULT_DAYS, ge=1, le=INVITE_MAX_DAYS)
    max_uses: int | None = Field(default=None, ge=1, le=10_000)
    requires_approval: bool = True

    @field_validator("label")
    @classmethod
    def _label(cls, v: str | None) -> str | None:
        v = (v or "").strip()
        return v or None


class CenterInviteOut(StrictORMModel):
    id: UUID
    center_id: UUID
    label: str | None
    requires_approval: bool
    expires_at: datetime | None
    max_uses: int | None
    use_count: int
    revoked_at: datetime | None
    created_at: datetime
    # ACTIVE | EXPIRED | REVOKED | EXHAUSTED. Calculado: el estado de un enlace
    # depende del reloj, así que no se guarda.
    status: str


class CenterInviteCreatedOut(CenterInviteOut):
    """Lo que responde la creación: la única vez que viaja el token en claro."""

    token: str
    join_url: str
    center_name: str


class CenterJoinRequestOut(StrictORMModel):
    id: UUID
    center_id: UUID
    invite_id: UUID | None
    full_name: str
    email: str
    status: str
    email_verified_at: datetime | None
    created_at: datetime


class CenterJoinRequestReject(StrictModel):
    reason: str | None = Field(default=None, max_length=500)


# ── Público ──────────────────────────────────────────────────────────────────

class InviteTokenIn(StrictModel):
    token: str = Field(min_length=16, max_length=200)


class InvitePublicOut(StrictModel):
    """Lo mínimo para que quien abre el enlace sepa a dónde está entrando."""

    center_name: str
    requires_approval: bool
    expires_at: datetime | None


class JoinRequestCreate(StrictModel):
    token: str = Field(min_length=16, max_length=200)
    full_name: str = Field(min_length=2, max_length=120)
    email: str = Field(max_length=254)
    accepted_terms_version: str = Field(max_length=20)

    @field_validator("full_name")
    @classmethod
    def _name(cls, v: str) -> str:
        v = " ".join(v.split())
        if len(v) < 2:
            raise ValueError("full_name is required")
        return v

    @field_validator("email")
    @classmethod
    def _email(cls, v: str) -> str:
        v = v.strip().lower()
        if not _EMAIL_RE.match(v):
            raise ValueError("invalid email")
        return v

class JoinRequestSubmitOut(StrictModel):
    status: str


class JoinRequestConfirmIn(StrictModel):
    """La contraseña llega aquí, con el correo ya probado, y no en el
    formulario público: ver `CenterInviteService.confirm`."""

    token: str = Field(min_length=16, max_length=200)
    password: str

    @field_validator("password")
    @classmethod
    def _password(cls, v: str) -> str:
        # La misma regla que el registro: una sola definición de contraseña válida.
        return UserCreate.password_strength(v)


class JoinRequestConfirmOut(StrictModel):
    # PENDING_REVIEW: falta que la coordinación apruebe.
    # APPROVED: la cuenta ya existe y puede iniciar sesión.
    status: str
    center_name: str
