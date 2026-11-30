from datetime import datetime
from typing import Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


FoodDonationRequestStatus = Literal[
    "pending",
    "accepted",
    "rejected",
    "withdrawn",
]


class FoodDonationRequestCreate(BaseModel):
    """Schema for a recipient requesting a food donation."""

    message: str | None = Field(
        default=None,
        max_length=2000,
    )


class FoodDonationRequestResponse(BaseModel):
    """Schema returned for a food donation request."""

    id: UUID
    food_donation_id: UUID
    recipient_organization_id: UUID
    message: str | None
    status: FoodDonationRequestStatus
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)