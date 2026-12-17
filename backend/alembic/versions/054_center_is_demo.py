"""Centros de demostración

`centers.is_demo` marca un centro de pruebas o de demostración: sigue operando
y conserva sus datos (sirven para capturas y para el video de demostración),
pero queda fuera de toda cifra que cruce centros: el panel público, los
totales nacionales, los reportes sin centro y la lista pública de centros.
Los centros existentes quedan como reales; la marca la pone el superadmin
desde /studio.

Revision ID: 054
Revises: 053
"""

import sqlalchemy as sa
from alembic import op

revision = "054"
down_revision = "053"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column(
        "centers",
        sa.Column("is_demo", sa.Boolean(), nullable=False, server_default=sa.false()),
    )


def downgrade() -> None:
    op.drop_column("centers", "is_demo")
