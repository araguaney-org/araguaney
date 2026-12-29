"""Asignación de centros a la administración nacional (Fase 37)

Toda la administración nacional ve todos los centros, pero solo opera los que
tiene asignados. Esta tabla dice cuáles. Ver `app/models/center_manager.py`.

Siembra: cada administración nacional que existe hoy queda asignada a cada
centro que existe hoy. Es lo mismo que podía hacer antes de esta migración, así
que nadie pierde nada el día del cambio; las asignaciones se afinan después.

Revision ID: 064
Revises: 063
"""

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects.postgresql import UUID

revision = "064"
down_revision = "063"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "center_managers",
        sa.Column(
            "center_id",
            UUID(as_uuid=True),
            sa.ForeignKey("centers.id", ondelete="CASCADE"),
            primary_key=True,
        ),
        sa.Column(
            "user_id",
            UUID(as_uuid=True),
            sa.ForeignKey("users.id", ondelete="CASCADE"),
            primary_key=True,
        ),
        sa.Column(
            "assigned_by",
            UUID(as_uuid=True),
            sa.ForeignKey("users.id", ondelete="SET NULL"),
            nullable=True,
        ),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
    )
    op.create_index("ix_center_managers_user", "center_managers", ["user_id"])
    op.execute(
        """
        INSERT INTO center_managers (center_id, user_id)
        SELECT c.id, u.id
        FROM centers c CROSS JOIN users u
        WHERE u.center_role = 'national_admin'
        """
    )


def downgrade() -> None:
    op.drop_index("ix_center_managers_user", table_name="center_managers")
    op.drop_table("center_managers")
