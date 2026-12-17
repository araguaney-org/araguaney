"""Prioridades de una campaña: qué urge, qué se recibe y qué ya sobra.

Cualitativo por diseño (ver `CampaignPriority`). Es lo único que las páginas
públicas enseñan sobre qué donar: el inventario sellado se leía al revés (una
lista de lo que hay parecía una lista de lo que falta) y además exponía la
operación de los centros.
"""

# Las anotaciones se evalúan tarde: el método `list` de la clase ocultaría el
# `list` integrado en `-> list[...]` en Python 3.12 (el de CI).
from __future__ import annotations

from collections import defaultdict
from uuid import UUID

from app.models.campaign import Campaign
from app.models.campaign_priority import PRIORITY_LEVELS, CampaignPriority
from app.models.product_type import PRODUCT_CATEGORIES
from app.repositories.audit_repository import AuditRepository
from app.repositories.campaign_priority_repository import CampaignPriorityRepository
from app.repositories.campaign_repository import CampaignRepository
from app.schemas.campaign_priority import (
    CampaignPriorityOut,
    CampaignPriorityUpsert,
    PublicCampaignPrioritiesOut,
    PublicCampaignPriorityOut,
    PublicPrioritiesOut,
)
from app.services.base import BaseService
from app.utils import cache
from app.utils.errors import api_error

# El agregado de todas las campañas públicas (`GET /v1/public/priorities`).
PUBLIC_PRIORITIES_CACHE_KEY = "public:priorities"

_LEVEL_ORDER = {level: i for i, level in enumerate(PRIORITY_LEVELS)}
_CATEGORY_ORDER = {category: i for i, category in enumerate(PRODUCT_CATEGORIES)}


def _sort_key(item: tuple[CampaignPriority, str | None]) -> tuple:
    """Urgente, se recibe, suficiente; dentro, por categoría y la categoría
    completa antes que sus productos."""
    priority, product_name = item
    return (
        _LEVEL_ORDER.get(priority.level, len(_LEVEL_ORDER)),
        _CATEGORY_ORDER.get(priority.category, len(_CATEGORY_ORDER)),
        product_name is not None,
        (product_name or "").casefold(),
    )


class CampaignPriorityService(BaseService):

    def list(self, campaign_id: UUID) -> list[CampaignPriorityOut]:
        self._campaign(campaign_id)
        return [self._to_out(p, name) for p, name in self._sorted(campaign_id)]

    def list_public(self, campaign_id: UUID) -> list[PublicCampaignPriorityOut]:
        return [self._to_public(p, name) for p, name in self._sorted(campaign_id)]

    def list_public_by_campaign(self) -> PublicPrioritiesOut:
        """Las campañas públicas que marcan algo, la más reciente primero.

        Las mismas condiciones que la ficha pública (activa, pública, no general
        y con slug). Una campaña sin prioridades no aparece: no le dice nada a
        quien quiere donar.
        """
        campaigns = CampaignRepository(self.db).find_public_active()
        rows = CampaignPriorityRepository(self.db).list_for_campaigns([c.id for c in campaigns])
        by_campaign: dict[UUID, list[tuple[CampaignPriority, str | None]]] = defaultdict(list)
        for priority, name in rows:
            by_campaign[priority.campaign_id].append((priority, name))
        return PublicPrioritiesOut(campaigns=[
            PublicCampaignPrioritiesOut(
                slug=campaign.slug,
                name=campaign.name,
                destination_country=campaign.destination_country,
                priorities=[
                    self._to_public(p, name)
                    for p, name in sorted(by_campaign[campaign.id], key=_sort_key)
                ],
            )
            for campaign in campaigns
            if by_campaign.get(campaign.id)
        ])

    def upsert(
        self,
        campaign_id: UUID,
        data: CampaignPriorityUpsert,
        *,
        user_id: UUID,
        ip: str | None = None,
    ) -> CampaignPriorityOut:
        campaign = self._campaign(campaign_id)
        self._reject_general(campaign)
        product_name = self._check_product(campaign, data)

        repo = CampaignPriorityRepository(self.db)
        priority = repo.find_match(campaign.id, data.category, data.product_type_id)
        if priority is None:
            priority = CampaignPriority(
                campaign_id=campaign.id,
                category=data.category,
                product_type_id=data.product_type_id,
            )
        priority.level = data.level
        priority.note = data.note
        priority.updated_by = user_id
        repo.save(priority)
        AuditRepository(self.db).log(
            "CAMPAIGN_PRIORITY_SET", "campaign",
            user_id=user_id, entity_id=str(campaign.id), ip=ip,
            extra={
                "category": data.category,
                "product_type_id": str(data.product_type_id) if data.product_type_id else None,
                "level": data.level,
            },
        )
        self.db.commit()
        self._invalidate(campaign)
        return self._to_out(priority, product_name)

    def delete(
        self, campaign_id: UUID, priority_id: UUID, *, user_id: UUID, ip: str | None = None
    ) -> None:
        campaign = self._campaign(campaign_id)
        repo = CampaignPriorityRepository(self.db)
        priority = repo.find_by_id(priority_id)
        if priority is None or priority.campaign_id != campaign.id:
            raise api_error("PRIORITY_NOT_FOUND", "Priority not found", status_code=404)
        extra = {
            "category": priority.category,
            "product_type_id": str(priority.product_type_id) if priority.product_type_id else None,
        }
        repo.delete(priority)
        AuditRepository(self.db).log(
            "CAMPAIGN_PRIORITY_CLEARED", "campaign",
            user_id=user_id, entity_id=str(campaign.id), ip=ip, extra=extra,
        )
        self.db.commit()
        self._invalidate(campaign)

    # ── internos ──────────────────────────────────────────────────────────────

    def _sorted(self, campaign_id: UUID) -> list[tuple[CampaignPriority, str | None]]:
        rows = CampaignPriorityRepository(self.db).list_with_product_names(campaign_id)
        return sorted(rows, key=_sort_key)

    def _campaign(self, campaign_id: UUID) -> Campaign:
        campaign = CampaignRepository(self.db).find_by_id(campaign_id)
        if not campaign:
            raise api_error("CAMPAIGN_NOT_FOUND", "Campaign not found", status_code=404)
        return campaign

    @staticmethod
    def _reject_general(campaign: Campaign) -> None:
        # La general no tiene página pública: una prioridad ahí no la vería
        # nadie, y daría a entender que esa campaña pide algo.
        if campaign.is_general:
            raise api_error(
                "PROTECTED_CAMPAIGN",
                "La campaña general no tiene prioridades",
                status_code=422,
            )

    def _check_product(self, campaign: Campaign, data: CampaignPriorityUpsert) -> str | None:
        if data.product_type_id is None:
            return None
        product = CampaignPriorityRepository(self.db).find_product(data.product_type_id)
        # Un producto exclusivo de otra campaña no se puede pedir en esta.
        if product is None or product.campaign_id not in (None, campaign.id):
            raise api_error(
                "PRODUCT_NOT_FOUND", "Product not found", field="product_type_id", status_code=422,
            )
        if product.category != data.category:
            raise api_error(
                "CATEGORY_MISMATCH",
                "El producto no pertenece a esa categoría",
                field="category",
                status_code=422,
            )
        return product.display_name

    @staticmethod
    def _invalidate(campaign: Campaign) -> None:
        """La ficha y el agregado enseñan prioridades; el listado público no cambia."""
        cache.delete(PUBLIC_PRIORITIES_CACHE_KEY)
        if campaign.slug:
            cache.delete(f"public:campaign:{campaign.slug}")

    @staticmethod
    def _to_public(priority: CampaignPriority, product_name: str | None) -> PublicCampaignPriorityOut:
        return PublicCampaignPriorityOut(
            category=priority.category,
            product_display_name=product_name,
            level=priority.level,
            note=priority.note,
        )

    @staticmethod
    def _to_out(priority: CampaignPriority, product_name: str | None) -> CampaignPriorityOut:
        return CampaignPriorityOut(
            id=priority.id,
            campaign_id=priority.campaign_id,
            category=priority.category,
            product_type_id=priority.product_type_id,
            product_display_name=product_name,
            level=priority.level,
            note=priority.note,
            updated_at=priority.updated_at,
        )
