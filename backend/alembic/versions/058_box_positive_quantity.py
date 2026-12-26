"""Cantidad y peso de caja positivos

Una caja con cantidad negativa se sellaba y restaba de los totales nacionales y
de los manifiestos. El esquema ya lo rechaza con un 422; este CHECK lo repite
en la base para que ningún camino futuro lo salte. Antes de aplicarlo se
comprobó que ninguna caja existente lo viola.

Revision ID: 058
Revises: 057
"""

from alembic import op

revision = "058"
down_revision = "057"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_check_constraint("ck_boxes_quantity_positive", "boxes", "quantity > 0")
    op.create_check_constraint(
        "ck_boxes_weight_positive", "boxes", "weight_kg IS NULL OR weight_kg > 0"
    )


def downgrade() -> None:
    op.drop_constraint("ck_boxes_weight_positive", "boxes", type_="check")
    op.drop_constraint("ck_boxes_quantity_positive", "boxes", type_="check")
