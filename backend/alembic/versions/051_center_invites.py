"""Invitaciones de centro y solicitudes para unirse

`center_invites` guarda el enlace que reparte un centro (solo el hash del
token). `center_join_requests` guarda a quien lo usó mientras espera: la cuenta
de voluntario se crea al confirmar el correo y, si la invitación lo pide, al
aprobarla la coordinación. Ver `app/models/center_invite.py`.

Revision ID: 051
Revises: 050
"""

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects.postgresql import UUID

revision = "051"
down_revision = "050"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "center_invites",
        sa.Column("id", UUID(as_uuid=True), primary_key=True),
        sa.Column(
            "center_id", UUID(as_uuid=True),
            sa.ForeignKey("centers.id", ondelete="CASCADE"), nullable=False,
        ),
        sa.Column("token_hash", sa.String(), nullable=False, unique=True),
        sa.Column("label", sa.String(120), nullable=True),
        sa.Column("requires_approval", sa.Boolean(), nullable=False, server_default="true"),
        sa.Column("expires_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("max_uses", sa.Integer(), nullable=True),
        sa.Column("use_count", sa.Integer(), nullable=False, server_default="0"),
        sa.Column(
            "created_by", UUID(as_uuid=True),
            sa.ForeignKey("users.id", ondelete="SET NULL"), nullable=True,
        ),
        sa.Column("revoked_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column(
            "revoked_by", UUID(as_uuid=True),
            sa.ForeignKey("users.id", ondelete="SET NULL"), nullable=True,
        ),
        sa.Column(
            "created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now(),
        ),
        sa.CheckConstraint("max_uses IS NULL OR max_uses > 0", name="ck_center_invites_max_uses"),
        sa.CheckConstraint("use_count >= 0", name="ck_center_invites_use_count"),
    )
    op.create_index("ix_center_invites_center_id", "center_invites", ["center_id"])

    op.create_table(
        "center_join_requests",
        sa.Column("id", UUID(as_uuid=True), primary_key=True),
        sa.Column(
            "center_id", UUID(as_uuid=True),
            sa.ForeignKey("centers.id", ondelete="CASCADE"), nullable=False,
        ),
        sa.Column(
            "invite_id", UUID(as_uuid=True),
            sa.ForeignKey("center_invites.id", ondelete="SET NULL"), nullable=True,
        ),
        sa.Column("full_name", sa.String(120), nullable=False),
        sa.Column("email", sa.String(254), nullable=False),
        sa.Column("hashed_password", sa.String(), nullable=True),
        sa.Column("accepted_terms_version", sa.String(), nullable=False),
        sa.Column("accepted_terms_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("requires_approval", sa.Boolean(), nullable=False, server_default="true"),
        sa.Column("status", sa.String(), nullable=False, server_default="PENDING_EMAIL"),
        sa.Column("email_verify_token_hash", sa.String(), nullable=True),
        sa.Column(
            "email_sent_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now(),
        ),
        sa.Column("email_verified_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column(
            "reviewed_by", UUID(as_uuid=True),
            sa.ForeignKey("users.id", ondelete="SET NULL"), nullable=True,
        ),
        sa.Column("reviewed_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("reject_reason", sa.Text(), nullable=True),
        sa.Column(
            "created_user_id", UUID(as_uuid=True),
            sa.ForeignKey("users.id", ondelete="SET NULL"), nullable=True,
        ),
        sa.Column(
            "created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now(),
        ),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=True),
        sa.CheckConstraint(
            "status IN ('PENDING_EMAIL', 'PENDING_REVIEW', 'APPROVED', 'REJECTED')",
            name="ck_center_join_requests_status",
        ),
    )
    op.create_index(
        "ix_center_join_requests_center_status", "center_join_requests", ["center_id", "status"]
    )
    op.create_index(
        "ix_center_join_requests_token", "center_join_requests", ["email_verify_token_hash"]
    )
    op.create_index(
        "ix_center_join_requests_email_lower",
        "center_join_requests",
        [sa.text("lower(email)")],
    )


def downgrade() -> None:
    op.drop_index("ix_center_join_requests_email_lower", table_name="center_join_requests")
    op.drop_index("ix_center_join_requests_token", table_name="center_join_requests")
    op.drop_index("ix_center_join_requests_center_status", table_name="center_join_requests")
    op.drop_table("center_join_requests")
    op.drop_index("ix_center_invites_center_id", table_name="center_invites")
    op.drop_table("center_invites")
