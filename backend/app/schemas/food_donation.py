
from datetime import datetime
from decimal import Decimal
from typing import Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


FoodType = Literal[
    "vegetarian",
    "non_vegetarian",
    "vegan",
    "other",
]

DonationStatus = Literal[
    "available",
    "reserved",
    "completed",
    "cancelled",
]


class FoodDonationBase(BaseModel):
    """Common fields for food donation data."""

    food_name: str = Field(
        min_length=2,
        max_length=200,
    )

    description: str | None = Field(
        default=None,
        max_length=2000,
    )

    food_category: str = Field(
        min_length=2,
        max_length=100,
    )

    food_type: FoodType

    quantity: Decimal = Field(
        gt=0,
        max_digits=10,
        decimal_places=2,
    )

    quantity_unit: str = Field(
        min_length=1,
        max_length=30,
    )

    prepared_at: datetime

    use_by: datetime

    allergen_information: str | None = Field(
        default=None,
        max_length=2000,
    )

    storage_instructions: str = Field(
        min_length=2,
        max_length=2000,
    )

    pickup_address: str = Field(
        min_length=5,
        max_length=500,
    )

    pickup_start: datetime

    pickup_end: datetime


class FoodDonationCreate(FoodDonationBase):
    """Schema for creating a food donation."""

    pass


class FoodDonationUpdate(BaseModel):
    """Schema for updating an existing food donation."""

    food_name: str | None = Field(
        default=None,
        min_length=2,
        max_length=200,
    )

    description: str | None = Field(
        default=None,
        max_length=2000,
    )

    food_category: str | None = Field(
        default=None,
        min_length=2,
        max_length=100,
    )

    food_type: FoodType | None = None

    quantity: Decimal | None = Field(
        default=None,
        gt=0,
        max_digits=10,
        decimal_places=2,
    )

    quantity_unit: str | None = Field(
        default=None,
        min_length=1,
        max_length=30,
    )

    prepared_at: datetime | None = None

    use_by: datetime | None = None

    allergen_information: str | None = Field(
        default=None,
        max_length=2000,
    )

    storage_instructions: str | None = Field(
        default=None,
        min_length=2,
        max_length=2000,
    )

    pickup_address: str | None = Field(
        default=None,
        min_length=5,
        max_length=500,
    )

    pickup_start: datetime | None = None

    pickup_end: datetime | None = None


class FoodDonationResponse(FoodDonationBase):
    """Schema returned for a food donation."""

    id: UUID

    donor_organization_id: UUID

    status: DonationStatus

    created_at: datetime

    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
