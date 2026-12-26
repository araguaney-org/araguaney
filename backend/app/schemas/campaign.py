from datetime import date, datetime
from decimal import Decimal
from uuid import UUID

from pydantic import Field, field_validator

from app.schemas._base import (
    StrictModel,
    StrictORMModel,
    StrictUUID,
    StrictDate,
    StrictDecimal,
    validate_country_code,
)


# Topes para los textos que la página pública enseña y que viajan en el JSON-LD.
# Holgados a propósito: frenan basura y abuso, no un nombre largo legítimo.
CAMPAIGN_NAME_MAX = 150
CAMPAIGN_DESCRIPTION_MAX = 2000


class CampaignCreate(StrictModel):
    name: str = Field(min_length=1, max_length=CAMPAIGN_NAME_MAX)
    origin_country: str | None = None
    destination_country: str | None = None
    description: str | None = Field(default=None, max_length=CAMPAIGN_DESCRIPTION_MAX)
    start_date: StrictDate | None = None
    end_date: StrictDate | None = None
    # Optional: every active user of these centers is added as a campaign
    # member on creation (same mechanism as adding members one by one).
    center_ids: list[StrictUUID] | None = None
    # Decisión explícita de enseñar la campaña en /eventos/{slug}. Por defecto
    # interna: publicar una campaña nunca es un efecto secundario del alta.
    is_public: bool = False

    @field_validator("origin_country", "destination_country")
    @classmethod
    def validate_country(cls, v: str | None) -> str | None:
        return validate_country_code(v)


class CampaignUpdate(StrictModel):
    name: str | None = Field(default=None, min_length=1, max_length=CAMPAIGN_NAME_MAX)
    origin_country: str | None = None
    destination_country: str | None = None
    description: str | None = Field(default=None, max_length=CAMPAIGN_DESCRIPTION_MAX)
    start_date: StrictDate | None = None
    end_date: StrictDate | None = None
    is_active: bool | None = None
    is_public: bool | None = None
    weight_goal_kg: StrictDecimal | None = None

    @field_validator("origin_country", "destination_country")
    @classmethod
    def validate_country(cls, v: str | None) -> str | None:
        return validate_country_code(v)


class CampaignOut(StrictORMModel):
    id: UUID
    name: str
    slug: str | None
    origin_country: str | None
    destination_country: str | None
    description: str | None
    start_date: date | None
    end_date: date | None
    is_active: bool
    is_general: bool
    is_public: bool = False
    weight_goal_kg: Decimal | None
    created_at: datetime


class CampaignMemberAdd(StrictModel):
    user_id: StrictUUID


class CampaignMemberOut(StrictORMModel):
    id: UUID
    email: str
    username: str
    full_name: str | None
    center_role: str | None
    center_id: UUID | None
    is_active: bool
