"""Versión de sesiones por usuario y tokens de restablecimiento con hash

`users.token_version` viaja en cada token de acceso. Sube cuando la contraseña
cambia o la cuenta se desactiva, y un token con otra versión deja de valer en
ese momento. Los tokens emitidos antes no la traen y cuentan como versión 0,
que es el valor inicial: desplegar no cierra ninguna sesión.

Desde esta versión `users.reset_password_token` guarda el SHA-256 del token.
Los que quedaron en claro se borran: un enlace pendiente deja de servir y basta
con pedir otro.

Revision ID: 056
Revises: 055
"""

import sqlalchemy as sa
from alembic import op

revision = "056"
down_revision = "055"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column(
        "users",
        sa.Column("token_version", sa.Integer(), nullable=False, server_default="0"),
    )
    op.execute(
        "UPDATE users SET reset_password_token = NULL, "
        "reset_password_token_expires_at = NULL "
        "WHERE reset_password_token IS NOT NULL"
    )


def downgrade() -> None:
    op.drop_column("users", "token_version")
