from datetime import datetime
from typing import Literal
from uuid import UUID

from pydantic import field_validator

from app.models.campaign_priority import PRIORITY_NOTE_MAX_LENGTH
from app.schemas._base import StrictModel, StrictORMModel, StrictUUID
from app.utils.sanitize import strip_html

PriorityLevel = Literal["URGENT", "ACCEPTED", "ENOUGH"]
ProductCategory = Literal[
    "MEDICINE", "MEDICAL_SUPPLY", "FOOD", "WATER",
    "HYGIENE", "TOOL", "RESCUE_GEAR", "OTHER",
]


class CampaignPriorityUpsert(StrictModel):
    """Fija el nivel de una categoría, o de un producto de esa categoría.

    Sin `product_type_id` la fila es de la categoría. Con él, el producto tiene
    que ser de esa categoría: la página lo agrupa ahí.
    """
    category: ProductCategory
    product_type_id: StrictUUID | None = None
    level: PriorityLevel
    # Se publica tal cual en la página de la campaña.
    note: str | None = None

    @field_validator("note")
    @classmethod
    def _clean_note(cls, v: str | None) -> str | None:
        if v is None:
            return None
        cleaned = strip_html(v)
        if len(cleaned) > PRIORITY_NOTE_MAX_LENGTH:
            raise ValueError(f"must be at most {PRIORITY_NOTE_MAX_LENGTH} characters")
        return cleaned or None


class CampaignPriorityOut(StrictORMModel):
    id: UUID
    campaign_id: UUID
    category: str
    product_type_id: UUID | None
    product_display_name: str | None = None
    level: str
    note: str | None
    updated_at: datetime | None = None


class PublicCampaignPriorityOut(StrictModel):
    """Lo que la página pública enseña de una prioridad. Sin ids de usuario."""
    category: str
    product_display_name: str | None
    level: str
    note: str | None


class PublicCampaignPrioritiesOut(StrictModel):
    """Una campaña pública con sus prioridades, para el agregado de `/necesidades`.

    Solo lo necesario para enlazar a su página: ni ids, ni centros, ni cifras de
    inventario.
    """
    slug: str
    name: str
    destination_country: str | None
    priorities: list[PublicCampaignPriorityOut]


class PublicPrioritiesOut(StrictModel):
    """Lo que marcan todas las campañas públicas, la más reciente primero.

    Envuelto en un objeto y no como lista suelta: así se le puede añadir un campo
    más adelante sin romper a un cliente que ya lo lee.
    """
    campaigns: list[PublicCampaignPrioritiesOut]
