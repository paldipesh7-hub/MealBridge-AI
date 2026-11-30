
"""add user roles

Revision ID: 9abb992ee180
Revises: 6ea75827085d
Create Date: 2026-11-27 00:18:59.555462
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# Revision identifiers
revision: str = '9abb992ee180'
down_revision: Union[str, Sequence[str], None] = '6ea75827085d'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Add user roles to the users table."""

    # Add the role column.
    # Existing users will automatically receive the donor role.
    op.add_column(
        'users',
        sa.Column(
            'role',
            sa.String(length=20),
            server_default='donor',
            nullable=False,
        ),
    )

    # Restrict roles to the three supported values.
    op.create_check_constraint(
        'ck_users_role',
        'users',
        "role IN ('donor', 'recipient', 'admin')",
    )


def downgrade() -> None:
    """Remove user roles from the users table."""

    op.drop_constraint(
        'ck_users_role',
        'users',
        type_='check',
    )

    op.drop_column('users', 'role')
