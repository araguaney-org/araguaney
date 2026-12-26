from datetime import date, datetime
from typing import Any
from uuid import UUID

from pydantic import Field, field_validator

from app.schemas.auth import check_password_strength
from app.schemas._base import StrictModel, StrictORMModel, StrictUUID, validate_country_code


# ── Audit ─────────────────────────────────────────────────────────────────────

class AuditLogOut(StrictORMModel):
    id: UUID
    user_id: UUID | None
    action: str
    entity_type: str
    entity_id: str | None
    extra: dict[str, Any] | None
    ip: str | None
    created_at: datetime


class AuditListOut(StrictModel):
    items: list[AuditLogOut]
    total: int
    limit: int
    offset: int


# ── Studio centers ────────────────────────────────────────────────────────────

class StudioCenterOut(StrictModel):
    """Un centro visto por la plataforma, con lo justo para decidir si es demo."""

    id: UUID
    name: str
    country_code: str | None
    state_name: str | None
    is_active: bool
    is_demo: bool
    created_at: datetime
    sealed_boxes: int
    users: int


class StudioCenterDemoPatch(StrictModel):
    """Solo la marca: el resto del centro se edita en `PATCH /v1/centers`."""

    is_demo: bool


# ── Studio users ──────────────────────────────────────────────────────────────

class StudioUserCreate(StrictModel):
    email: str
    username: str
    full_name: str | None = None
    center_id: StrictUUID | None = None
    center_role: str = "volunteer"
    country_code: str | None = None
    password: str | None = None  # if None, a random temp password is generated

    @field_validator("country_code")
    @classmethod
    def validate_country(cls, v: str | None) -> str | None:
        return validate_country_code(v)

    @field_validator("password")
    @classmethod
    def password_strength(cls, v: str | None) -> str | None:
        # La misma política que cualquier otra contraseña: aunque sea temporal,
        # vale hasta siete días y viaja por correo.
        return None if v is None else check_password_strength(v)


class StudioUserPatch(StrictModel):
    center_id: StrictUUID | None = None
    center_role: str | None = None
    is_active: bool | None = None
    full_name: str | None = None
    country_code: str | None = None

    @field_validator("country_code")
    @classmethod
    def validate_country(cls, v: str | None) -> str | None:
        return validate_country_code(v)


# ── Requests ──────────────────────────────────────────────────────────────────

class RequestMessageOut(StrictORMModel):
    id: UUID
    request_id: UUID
    author_id: UUID | None
    body: str
    created_at: datetime


class RequestOut(StrictORMModel):
    id: UUID
    author_id: UUID | None
    center_id: UUID | None
    title: str
    description: str
    status: str
    created_at: datetime
    updated_at: datetime
    messages: list[RequestMessageOut] = []


class RequestMatchOut(StrictModel):
    """Una categoría que pide la solicitud y el stock que hay de ella.

    Las cifras salen de un `GROUP BY` sobre las cajas, nunca del modelo de IA:
    la IA solo interpreta qué categorías pide el texto.
    """

    category: str
    total_units: int
    box_count: int


class RequestCreate(StrictModel):
    # Con tope: la descripción entera va al modelo de IA en cada emparejamiento.
    title: str = Field(min_length=1, max_length=200)
    description: str = Field(min_length=1, max_length=5000)


class RequestMessageCreate(StrictModel):
    body: str = Field(min_length=1, max_length=5000)


class RequestStatusPatch(StrictModel):
    status: str


# ── Gasto de IA (Fase 23, task 3) ────────────────────────────────────────────

class AICapabilityUsageOut(StrictORMModel):
    capability: str
    # Estado del interruptor, no del uso. Cero llamadas con la capacidad
    # encendida y cero llamadas con la capacidad apagada piden acciones
    # opuestas, así que el panel no puede confundirlas.
    enabled: bool
    calls: int
    input_tokens: int
    output_tokens: int
    cost_usd: float


class AIDailySpendOut(StrictORMModel):
    day: date
    cost_usd: float
    calls: int


class AICenterSpendOut(StrictORMModel):
    center_name: str
    cost_usd: float


class AIUsageReportOut(StrictORMModel):
    month_start: datetime
    monthly_budget_usd: float
    month_spend_usd: float
    budget_exhausted: bool
    # Sin proveedor configurado toda capacidad está apagada aunque su bandera
    # diga que sí.
    provider_configured: bool
    model: str
    capabilities: list[AICapabilityUsageOut]
    daily: list[AIDailySpendOut]
    top_centers: list[AICenterSpendOut]
