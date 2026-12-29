import re
from datetime import datetime
from uuid import UUID

from pydantic import Field, field_validator

from app.schemas._base import StrictModel, StrictORMModel
from app.utils.center_time import validate_timezone

_COUNTRY_CODE_RE = re.compile(r"^[A-Z]{2}$")


def _validate_country_code(v: str | None) -> str | None:
    if v is not None and not _COUNTRY_CODE_RE.match(v):
        raise ValueError("country_code must be 2 uppercase letters (ISO 3166-1 alpha-2)")
    return v


class CenterCreate(StrictModel):
    name: str
    address: str | None = None
    contact_name: str | None = None
    contact_email: str | None = None
    contact_phone: str | None = None
    country_code: str | None = None
    state_name: str | None = None
    # Identidad del centro como emisor de documentos de transporte (Fase 21).
    # Se imprime tal cual: no se valida el formato, porque un RFC, un RIF y
    # un EIN no se parecen en nada.
    legal_name: str | None = None
    tax_id: str | None = None
    # Zona IANA donde se corta el día del centro (Fase 27). Vacía = UTC.
    timezone: str | None = None

    @field_validator("country_code")
    @classmethod
    def validate_country_code(cls, v: str | None) -> str | None:
        return _validate_country_code(v)

    @field_validator("timezone")
    @classmethod
    def validate_timezone(cls, v: str | None) -> str | None:
        return validate_timezone(v)


class CenterUpdate(StrictModel):
    name: str | None = None
    address: str | None = None
    contact_name: str | None = None
    contact_email: str | None = None
    contact_phone: str | None = None
    is_active: bool | None = None
    country_code: str | None = None
    state_name: str | None = None
    # Identidad del centro como emisor de documentos de transporte (Fase 21).
    # Se imprime tal cual: no se valida el formato, porque un RFC, un RIF y
    # un EIN no se parecen en nada.
    legal_name: str | None = None
    tax_id: str | None = None
    # Zona IANA donde se corta el día del centro (Fase 27). Vacía = UTC.
    timezone: str | None = None

    @field_validator("country_code")
    @classmethod
    def validate_country_code(cls, v: str | None) -> str | None:
        return _validate_country_code(v)

    @field_validator("timezone")
    @classmethod
    def validate_timezone(cls, v: str | None) -> str | None:
        return validate_timezone(v)


class CenterOut(StrictORMModel):
    id: UUID
    name: str
    address: str | None
    contact_name: str | None
    contact_email: str | None
    contact_phone: str | None
    country_code: str | None
    state_name: str | None
    legal_name: str | None = None
    tax_id: str | None = None
    timezone: str | None = None
    is_active: bool
    # Centro de demostración: opera, pero queda fuera de las cifras públicas y
    # nacionales. Solo se cambia desde /studio (`StudioCenterDemoPatch`).
    is_demo: bool = False
    created_at: datetime
    # Si quien consulta puede operar el centro (Fase 37). La administración
    # nacional ve todos los centros, pero solo opera los que tiene asignados.
    can_manage: bool = True


class CenterManagerOut(StrictORMModel):
    """Una persona que lleva un centro. Solo el nombre: ver
    `app/services/center_manager_service.py`."""

    id: UUID
    full_name: str | None


class CenterManagerAssign(StrictModel):
    email: str = Field(min_length=3, max_length=254)


class TimezoneOptions(StrictModel):
    """Zonas para elegir al dar de alta un centro, acotadas por país."""

    country_code: str | None
    timezones: list[str]
