"""Último paso TOTP aceptado

Un código de verificación en dos pasos valía durante toda su ventana: quien lo
capturara podía usarlo otra vez. `users.totp_last_step` guarda el paso de tiempo
del último código aceptado y uno igual o anterior se rechaza.

Revision ID: 059
Revises: 058
"""

import sqlalchemy as sa
from alembic import op

revision = "059"
down_revision = "058"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column("users", sa.Column("totp_last_step", sa.BigInteger(), nullable=True))


def downgrade() -> None:
    op.drop_column("users", "totp_last_step")
