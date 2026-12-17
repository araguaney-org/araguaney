from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.campaign_priority import CampaignPriority
from app.models.product_type import ProductType
from app.repositories.base import BaseRepository


class CampaignPriorityRepository(BaseRepository[CampaignPriority]):
    """Prioridades de una campaña. Las campañas son nacionales: no hay centro
    por el cual acotar, y escribir aquí lo restringe el router a national_admin."""

    def __init__(self, db: Session) -> None:
        super().__init__(db)
        self.model = CampaignPriority

    def list_with_product_names(
        self, campaign_id: UUID
    ) -> list[tuple[CampaignPriority, str | None]]:
        """Cada prioridad con el nombre de su producto (nulo si es de categoría).

        Sin orden en SQL: el orden por nivel lo decide el servicio, para no
        depender de cómo cada motor ordena un CASE.
        """
        stmt = (
            select(CampaignPriority, ProductType.display_name)
            .outerjoin(ProductType, ProductType.id == CampaignPriority.product_type_id)
            .where(CampaignPriority.campaign_id == campaign_id)
        )
        return [(row[0], row[1]) for row in self.db.execute(stmt).all()]

    def list_for_campaigns(
        self, campaign_ids: list[UUID]
    ) -> list[tuple[CampaignPriority, str | None]]:
        """Lo mismo que `list_with_product_names`, para varias campañas en una consulta."""
        if not campaign_ids:
            return []
        stmt = (
            select(CampaignPriority, ProductType.display_name)
            .outerjoin(ProductType, ProductType.id == CampaignPriority.product_type_id)
            .where(CampaignPriority.campaign_id.in_(campaign_ids))
        )
        return [(row[0], row[1]) for row in self.db.execute(stmt).all()]

    def find_by_id(self, priority_id: UUID) -> CampaignPriority | None:
        return self.db.get(CampaignPriority, priority_id)

    def find_match(
        self, campaign_id: UUID, category: str, product_type_id: UUID | None
    ) -> CampaignPriority | None:
        """La fila que ocupa el mismo lugar: misma categoría, o mismo producto."""
        stmt = select(CampaignPriority).where(CampaignPriority.campaign_id == campaign_id)
        if product_type_id is None:
            stmt = stmt.where(
                CampaignPriority.category == category,
                CampaignPriority.product_type_id.is_(None),
            )
        else:
            stmt = stmt.where(CampaignPriority.product_type_id == product_type_id)
        return self.db.execute(stmt).scalar_one_or_none()

    def find_product(self, product_type_id: UUID) -> ProductType | None:
        return self.db.get(ProductType, product_type_id)

    def save(self, priority: CampaignPriority) -> CampaignPriority:
        self.db.add(priority)
        self.db.flush()
        return priority

    def delete(self, priority: CampaignPriority) -> None:
        self.db.delete(priority)
        self.db.flush()
