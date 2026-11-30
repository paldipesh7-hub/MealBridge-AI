
"""add organization verification workflow

Revision ID: 628c4655dedd
Revises: fc2e55ba67d3
Create Date: 2026-11-27 13:41:47.369848
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# Revision identifiers
revision: str = "628c4655dedd"
down_revision: Union[str, Sequence[str], None] = "fc2e55ba67d3"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Add organization verification workflow."""

    # --------------------------------------------------
    # DONOR ORGANIZATIONS
    # --------------------------------------------------

    # Add status as nullable temporarily so existing data
    # can be migrated before enforcing NOT NULL.
    op.add_column(
        "donor_organizations",
        sa.Column(
            "verification_status",
            sa.String(length=20),
            server_default="pending",
            nullable=True,
        ),
    )

    # Preserve the previous verification status.
    op.execute(
        """
        UPDATE donor_organizations
        SET verification_status =
            CASE
                WHEN is_verified = TRUE THEN 'approved'
                ELSE 'pending'
            END
        """
    )

    op.alter_column(
        "donor_organizations",
        "verification_status",
        existing_type=sa.String(length=20),
        nullable=False,
        server_default="pending",
    )

    op.add_column(
        "donor_organizations",
        sa.Column("verification_notes", sa.String(length=500), nullable=True),
    )

    op.add_column(
        "donor_organizations",
        sa.Column("reviewed_by", sa.Uuid(), nullable=True),
    )

    op.add_column(
        "donor_organizations",
        sa.Column("reviewed_at", sa.DateTime(timezone=True), nullable=True),
    )

    op.create_foreign_key(
        "fk_donor_organizations_reviewed_by_users",
        "donor_organizations",
        "users",
        ["reviewed_by"],
        ["id"],
        ondelete="SET NULL",
    )

    op.create_check_constraint(
        "ck_donor_organization_verification_status",
        "donor_organizations",
        "verification_status IN ('pending', 'approved', 'rejected')",
    )

    # Remove the old column only after preserving its values.
    op.drop_column("donor_organizations", "is_verified")

    # --------------------------------------------------
    # RECIPIENT ORGANIZATIONS
    # --------------------------------------------------

    op.add_column(
        "recipient_organizations",
        sa.Column(
            "verification_status",
            sa.String(length=20),
            server_default="pending",
            nullable=True,
        ),
    )

    op.execute(
        """
        UPDATE recipient_organizations
        SET verification_status =
            CASE
                WHEN is_verified = TRUE THEN 'approved'
                ELSE 'pending'
            END
        """
    )

    op.alter_column(
        "recipient_organizations",
        "verification_status",
        existing_type=sa.String(length=20),
        nullable=False,
        server_default="pending",
    )

    op.add_column(
        "recipient_organizations",
        sa.Column("verification_notes", sa.String(length=500), nullable=True),
    )

    op.add_column(
        "recipient_organizations",
        sa.Column("reviewed_by", sa.Uuid(), nullable=True),
    )

    op.add_column(
        "recipient_organizations",
        sa.Column("reviewed_at", sa.DateTime(timezone=True), nullable=True),
    )

    op.create_foreign_key(
        "fk_recipient_organizations_reviewed_by_users",
        "recipient_organizations",
        "users",
        ["reviewed_by"],
        ["id"],
        ondelete="SET NULL",
    )

    op.create_check_constraint(
        "ck_recipient_organization_verification_status",
        "recipient_organizations",
        "verification_status IN ('pending', 'approved', 'rejected')",
    )

    op.drop_column("recipient_organizations", "is_verified")


def downgrade() -> None:
    """Restore the previous boolean verification structure."""

    # --------------------------------------------------
    # RECIPIENT ORGANIZATIONS
    # --------------------------------------------------

    op.drop_constraint(
        "ck_recipient_organization_verification_status",
        "recipient_organizations",
        type_="check",
    )

    op.drop_constraint(
        "fk_recipient_organizations_reviewed_by_users",
        "recipient_organizations",
        type_="foreignkey",
    )

    op.add_column(
        "recipient_organizations",
        sa.Column("is_verified", sa.Boolean(), nullable=True),
    )

    op.execute(
        """
        UPDATE recipient_organizations
        SET is_verified =
            CASE
                WHEN verification_status = 'approved' THEN TRUE
                ELSE FALSE
            END
        """
    )

    op.alter_column(
        "recipient_organizations",
        "is_verified",
        existing_type=sa.Boolean(),
        nullable=False,
        server_default=sa.text("false"),
    )

    op.drop_column("recipient_organizations", "reviewed_at")
    op.drop_column("recipient_organizations", "reviewed_by")
    op.drop_column("recipient_organizations", "verification_notes")
    op.drop_column("recipient_organizations", "verification_status")

    # --------------------------------------------------
    # DONOR ORGANIZATIONS
    # --------------------------------------------------

    op.drop_constraint(
        "ck_donor_organization_verification_status",
        "donor_organizations",
        type_="check",
    )

    op.drop_constraint(
        "fk_donor_organizations_reviewed_by_users",
        "donor_organizations",
        type_="foreignkey",
    )

    op.add_column(
        "donor_organizations",
        sa.Column("is_verified", sa.Boolean(), nullable=True),
    )

    op.execute(
        """
        UPDATE donor_organizations
        SET is_verified =
            CASE
                WHEN verification_status = 'approved' THEN TRUE
                ELSE FALSE
            END
        """
    )

    op.alter_column(
        "donor_organizations",
        "is_verified",
        existing_type=sa.Boolean(),
        nullable=False,
        server_default=sa.text("false"),
    )

    op.drop_column("donor_organizations", "reviewed_at")
    op.drop_column("donor_organizations", "reviewed_by")
    op.drop_column("donor_organizations", "verification_notes")
    op.drop_column("donor_organizations", "verification_status")
