"""Caducidad de la contraseña temporal

La contraseña temporal viaja en claro por correo. Hasta ahora valía para
siempre: quien leyera ese correo meses después entraba. Desde esta versión vale
siete días (app/services/temporary_password.py).

Las cuentas que hoy tienen una contraseña temporal sin usar reciben el mismo
plazo contado desde el despliegue, para no dejarlas fuera de golpe.

Revision ID: 057
Revises: 056
"""

import sqlalchemy as sa
from alembic import op

revision = "057"
down_revision = "056"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column(
        "users",
        sa.Column("temp_password_expires_at", sa.DateTime(timezone=True), nullable=True),
    )
    op.execute(
        "UPDATE users SET temp_password_expires_at = now() + interval '7 days' "
        "WHERE must_change_password"
    )


def downgrade() -> None:
    op.drop_column("users", "temp_password_expires_at")
