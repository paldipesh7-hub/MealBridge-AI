
import uuid
from datetime import datetime
from decimal import Decimal

from sqlalchemy import (
    CheckConstraint,
    DateTime,
    ForeignKey,
    Numeric,
    String,
    Text,
    Uuid,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class FoodDonation(Base):
    """
    Database model representing a food donation
    created by an approved donor organization.
    """

    __tablename__ = "food_donations"

    __table_args__ = (
        CheckConstraint(
            "status IN ('available', 'reserved', 'completed', 'cancelled')",
            name="ck_food_donations_status",
        ),
        CheckConstraint(
            "quantity > 0",
            name="ck_food_donations_quantity_positive",
        ),
        CheckConstraint(
            "food_type IN ('vegetarian', 'non_vegetarian', 'vegan', 'other')",
            name="ck_food_donations_food_type",
        ),
        CheckConstraint(
            "use_by > prepared_at",
            name="ck_food_donations_use_by_after_prepared",
        ),
        CheckConstraint(
            "pickup_end > pickup_start",
            name="ck_food_donations_pickup_end_after_start",
        ),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )

    donor_organization_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("donor_organizations.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    food_name: Mapped[str] = mapped_column(
        String(200),
        nullable=False,
    )

    description: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    food_category: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
    )

    food_type: Mapped[str] = mapped_column(
        String(30),
        nullable=False,
    )

    quantity: Mapped[Decimal] = mapped_column(
        Numeric(10, 2),
        nullable=False,
    )

    quantity_unit: Mapped[str] = mapped_column(
        String(30),
        nullable=False,
    )

    prepared_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
    )

    use_by: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
    )

    allergen_information: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    storage_instructions: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )

    pickup_address: Mapped[str] = mapped_column(
        String(500),
        nullable=False,
    )

    pickup_start: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
    )

    pickup_end: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
    )

    status: Mapped[str] = mapped_column(
        String(20),
        default="available",
        server_default="available",
        nullable=False,
        index=True,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )

    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )
