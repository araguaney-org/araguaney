"""Idioma de cada donación pre-registrada

`donations.locale` guarda el idioma de la página desde la que se anunció la
donación (es, en o pt), para que los correos a la persona donante salgan en ese
idioma. Las donaciones existentes quedan en español, que es el idioma en que ya
recibieron sus correos.

Revision ID: 053
Revises: 052
"""

import sqlalchemy as sa
from alembic import op

revision = "053"
down_revision = "052"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column(
        "donations",
        sa.Column("locale", sa.String(length=2), nullable=False, server_default="es"),
    )
    op.create_check_constraint(
        "ck_donations_locale", "donations", "locale IN ('es', 'en', 'pt')"
    )


def downgrade() -> None:
    op.drop_constraint("ck_donations_locale", "donations", type_="check")
    op.drop_column("donations", "locale")
