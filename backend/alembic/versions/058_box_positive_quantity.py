"""Peso de caja positivo

La cantidad de una caja ya tenía `CHECK (quantity > 0)` desde la migración 002,
pero el esquema de entrada no lo validaba: una cantidad negativa llegaba a la
base y respondía con un 500. El esquema ahora responde un 422 claro, y este
CHECK agrega la regla que faltaba en la base, la del peso. Antes de aplicarlo se
comprobó que ninguna caja existente la viola.

Revision ID: 058
Revises: 057
"""

from alembic import op

revision = "058"
down_revision = "057"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_check_constraint(
        "ck_boxes_weight_positive", "boxes", "weight_kg IS NULL OR weight_kg > 0"
    )


def downgrade() -> None:
    op.drop_constraint("ck_boxes_weight_positive", "boxes", type_="check")
