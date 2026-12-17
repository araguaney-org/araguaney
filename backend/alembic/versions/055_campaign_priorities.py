"""Prioridades por campaña

`campaign_priorities` dice, por categoría o por producto, si una campaña lo
necesita con urgencia, lo recibe o ya tiene suficiente. Cualitativo a
propósito: nadie puede sostener metas numéricas por producto en plena
emergencia. La página pública de la campaña lo enseña arriba de lo que ya se
reunió.

Dos índices únicos parciales: una fila por (campaña, categoría) cuando no hay
producto, y una por (campaña, producto) cuando lo hay.

Revision ID: 055
Revises: 054
"""

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects.postgresql import UUID

revision = "055"
down_revision = "054"
branch_labels = None
depends_on = None

_LEVELS = "'URGENT', 'ACCEPTED', 'ENOUGH'"
_CATEGORIES = (
    "'MEDICINE', 'MEDICAL_SUPPLY', 'FOOD', 'WATER', "
    "'HYGIENE', 'TOOL', 'RESCUE_GEAR', 'OTHER'"
)


def upgrade() -> None:
    op.create_table(
        "campaign_priorities",
        sa.Column("id", UUID(as_uuid=True), primary_key=True),
        sa.Column(
            "campaign_id", UUID(as_uuid=True),
            sa.ForeignKey("campaigns.id", ondelete="CASCADE"), nullable=False,
        ),
        sa.Column("category", sa.String(), nullable=False),
        sa.Column(
            "product_type_id", UUID(as_uuid=True),
            sa.ForeignKey("product_types.id", ondelete="CASCADE"), nullable=True,
        ),
        sa.Column("level", sa.String(), nullable=False),
        sa.Column("note", sa.String(length=140), nullable=True),
        sa.Column(
            "updated_by", UUID(as_uuid=True),
            sa.ForeignKey("users.id", ondelete="SET NULL"), nullable=True,
        ),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=True),
        sa.CheckConstraint(f"level IN ({_LEVELS})", name="ck_campaign_priorities_level"),
        sa.CheckConstraint(f"category IN ({_CATEGORIES})", name="ck_campaign_priorities_category"),
    )
    op.create_index("ix_campaign_priorities_campaign_id", "campaign_priorities", ["campaign_id"])
    op.create_index(
        "uq_campaign_priorities_category",
        "campaign_priorities",
        ["campaign_id", "category"],
        unique=True,
        postgresql_where=sa.text("product_type_id IS NULL"),
        sqlite_where=sa.text("product_type_id IS NULL"),
    )
    op.create_index(
        "uq_campaign_priorities_product",
        "campaign_priorities",
        ["campaign_id", "product_type_id"],
        unique=True,
        postgresql_where=sa.text("product_type_id IS NOT NULL"),
        sqlite_where=sa.text("product_type_id IS NOT NULL"),
    )


def downgrade() -> None:
    op.drop_index("uq_campaign_priorities_product", table_name="campaign_priorities")
    op.drop_index("uq_campaign_priorities_category", table_name="campaign_priorities")
    op.drop_index("ix_campaign_priorities_campaign_id", table_name="campaign_priorities")
    op.drop_table("campaign_priorities")
