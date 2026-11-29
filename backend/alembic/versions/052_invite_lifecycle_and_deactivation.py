"""Enlaces sin vencimiento y quién desactivó una cuenta

- `center_invites.expires_at` admite NULL: el enlace vale hasta que lo
  desactiven. Una restricción impide la combinación peligrosa, un enlace que no
  vence y deja entrar sin aprobación.
- `users.deactivated_by`: quién desactivó la cuenta. La coordinación puede
  reactivar a su voluntariado, pero no deshacer lo que decidió un rol superior.

Revision ID: 052
Revises: 051
"""

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects.postgresql import UUID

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
    op.add_column(
        "users",
        sa.Column(
            "deactivated_by",
            UUID(as_uuid=True),
            sa.ForeignKey("users.id", ondelete="SET NULL", name="fk_users_deactivated_by"),
            nullable=True,
        ),
    )


def downgrade() -> None:
    op.drop_constraint("fk_users_deactivated_by", "users", type_="foreignkey")
    op.drop_column("users", "deactivated_by")
    op.drop_constraint(
        "ck_center_invites_open_ended_needs_approval", "center_invites", type_="check"
    )
    # Volver a NOT NULL exige una fecha: los enlaces sin vencimiento se cierran
    # hoy, que es lo más prudente para algo que se pensó abierto.
    op.execute("UPDATE center_invites SET expires_at = now() WHERE expires_at IS NULL")
    op.alter_column(
        "center_invites", "expires_at", existing_type=sa.DateTime(timezone=True), nullable=False
    )
