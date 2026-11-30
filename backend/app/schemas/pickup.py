
from datetime import datetime
from typing import Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict


PickupStatus = Literal[
    "scheduled",
    "ready_for_pickup",
    "completed",
]


class PickupResponse(BaseModel):
    """Schema returned for pickup tracking information."""

    id: UUID
    food_donation_request_id: UUID

    status: PickupStatus

    ready_at: datetime | None
    completed_at: datetime | None

    food_name: str
    pickup_address: str
    pickup_start: datetime
    pickup_end: datetime

    quantity: float
    quantity_unit: str

    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
