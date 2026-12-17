import uuid

from sqlalchemy import CheckConstraint, Column, DateTime, ForeignKey, Index, String
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func

from app.database import Base
from app.models.product_type import PRODUCT_CATEGORIES

# Orden en que se enseñan: lo urgente arriba, lo que sobra al final.
PRIORITY_LEVELS = ("URGENT", "ACCEPTED", "ENOUGH")

# La nota se publica tal cual en la página de la campaña: corta a propósito.
PRIORITY_NOTE_MAX_LENGTH = 140

_LEVELS_SQL = ", ".join(f"'{level}'" for level in PRIORITY_LEVELS)
_CATEGORIES_SQL = ", ".join(f"'{category}'" for category in PRODUCT_CATEGORIES)


class CampaignPriority(Base):
    """Qué tanto necesita una campaña una categoría o un producto concreto.

    Cualitativo por diseño: urgente, se recibe o ya hay suficiente. Nadie en una
    emergencia puede sostener una meta como "faltan 300 frascos", y una cifra
    inventada en una página pública se lee como verdad. Tres niveles sí se
    pueden mantener al día con un clic.

    Una fila es de categoría (`product_type_id` nulo) o de producto, cuando un
    producto importa más que su categoría. Dos índices únicos parciales impiden
    duplicados en cada caso; son parciales en Postgres y en SQLite por igual,
    así que la prueba mide lo mismo que corre en producción.
    """

    __tablename__ = "campaign_priorities"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    campaign_id = Column(
        UUID(as_uuid=True), ForeignKey("campaigns.id", ondelete="CASCADE"), nullable=False,
    )
    category = Column(String, nullable=False)
    # CASCADE y no SET NULL: anular el producto convertiría "este medicamento es
    # urgente" en "toda la categoría es urgente" sin que nadie lo decidiera, y
    # además chocaría con la fila de categoría que ya exista.
    product_type_id = Column(
        UUID(as_uuid=True), ForeignKey("product_types.id", ondelete="CASCADE"), nullable=True,
    )
    level = Column(String, nullable=False)
    note = Column(String(PRIORITY_NOTE_MAX_LENGTH), nullable=True)
    updated_by = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=False, server_default=func.now())
    updated_at = Column(DateTime(timezone=True), nullable=True, onupdate=func.now())

    __table_args__ = (
        CheckConstraint(f"level IN ({_LEVELS_SQL})", name="ck_campaign_priorities_level"),
        CheckConstraint(f"category IN ({_CATEGORIES_SQL})", name="ck_campaign_priorities_category"),
        Index("ix_campaign_priorities_campaign_id", "campaign_id"),
        Index(
            "uq_campaign_priorities_category",
            "campaign_id", "category",
            unique=True,
            postgresql_where=product_type_id.is_(None),
            sqlite_where=product_type_id.is_(None),
        ),
        Index(
            "uq_campaign_priorities_product",
            "campaign_id", "product_type_id",
            unique=True,
            postgresql_where=product_type_id.isnot(None),
            sqlite_where=product_type_id.isnot(None),
        ),
    )
