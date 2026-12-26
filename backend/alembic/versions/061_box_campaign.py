"""La campaña viaja con la caja

`boxes.campaign_id` se llena desde la captura de cada caja. Los reportes de
campaña la leen de la caja y ya no unen con la captura: una caja recibida por
transferencia la cuenta el centro destino, y con RLS activo ese centro no
vería la captura del origen (ni debe: lleva los datos del donante de otro
centro). Fase 36, tarea 6.

Revision ID: 061
Revises: 060
"""

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects.postgresql import UUID

revision = "061"
down_revision = "060"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column("boxes", sa.Column("campaign_id", UUID(as_uuid=True), nullable=True))
    op.create_foreign_key(
        "boxes_campaign_id_fkey", "boxes", "campaigns", ["campaign_id"], ["id"], ondelete="RESTRICT"
    )
    op.create_index("ix_boxes_campaign_id", "boxes", ["campaign_id"])
    op.execute(
        "UPDATE boxes SET campaign_id = intakes.campaign_id "
        "FROM intakes WHERE boxes.intake_id = intakes.id AND boxes.campaign_id IS NULL"
    )


def downgrade() -> None:
    op.drop_index("ix_boxes_campaign_id", table_name="boxes")
    op.drop_constraint("boxes_campaign_id_fkey", "boxes", type_="foreignkey")
    op.drop_column("boxes", "campaign_id")
