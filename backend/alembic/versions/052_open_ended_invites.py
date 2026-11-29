"""Enlaces de invitación sin vencimiento

`center_invites.expires_at` admite NULL: el enlace vale hasta que lo
desactiven. Una restricción impide la combinación peligrosa, un enlace que no
vence y deja entrar sin aprobación.

Revision ID: 052
Revises: 051
"""

import sqlalchemy as sa
from alembic import op

revision = "052"
down_revision = "051"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.alter_column(
        "center_invites", "expires_at", existing_type=sa.DateTime(timezone=True), nullable=True
    )
    op.create_check_constraint(
        "ck_center_invites_open_ended_needs_approval",
        "center_invites",
        "expires_at IS NOT NULL OR requires_approval",
    )


def downgrade() -> None:
    op.drop_constraint(
        "ck_center_invites_open_ended_needs_approval", "center_invites", type_="check"
    )
    # Volver a NOT NULL exige una fecha: los enlaces sin vencimiento se cierran
    # hoy, que es lo más prudente para algo que se pensó abierto.
    op.execute("UPDATE center_invites SET expires_at = now() WHERE expires_at IS NULL")
    op.alter_column(
        "center_invites", "expires_at", existing_type=sa.DateTime(timezone=True), nullable=False
    )
