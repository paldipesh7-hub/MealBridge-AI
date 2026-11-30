
from datetime import datetime
from typing import Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class OrganizationBase(BaseModel):
    """Common fields for organization profiles."""

    organization_name: str = Field(
        min_length=2,
        max_length=200,
    )

    organization_type: str = Field(
        min_length=2,
        max_length=100,
    )

    registration_number: str | None = Field(
        default=None,
        max_length=100,
    )

    contact_person: str = Field(
        min_length=2,
        max_length=150,
    )

    contact_email: EmailStr

    contact_phone: str = Field(
        min_length=7,
        max_length=20,
    )

    address_line: str = Field(
        min_length=5,
        max_length=255,
    )

    city: str = Field(
        min_length=2,
        max_length=100,
    )

    state: str = Field(
        min_length=2,
        max_length=100,
    )

    postal_code: str = Field(
        min_length=4,
        max_length=20,
    )


class DonorOrganizationCreate(OrganizationBase):
    """Schema for creating a donor organization profile."""

    pass


class RecipientOrganizationCreate(OrganizationBase):
    """Schema for creating a recipient organization profile."""

    pass


class DonorOrganizationResponse(OrganizationBase):
    """Schema returned for a donor organization."""

    id: UUID
    user_id: UUID

    verification_status: Literal[
        "pending",
        "approved",
        "rejected",
    ]

    verification_notes: str | None
    reviewed_by: UUID | None
    reviewed_at: datetime | None

    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class RecipientOrganizationResponse(OrganizationBase):
    """Schema returned for a recipient organization."""

    id: UUID
    user_id: UUID

    verification_status: Literal[
        "pending",
        "approved",
        "rejected",
    ]

    verification_notes: str | None
    reviewed_by: UUID | None
    reviewed_at: datetime | None

    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class OrganizationVerificationUpdate(BaseModel):
    """Schema for admin approval or rejection decisions."""

    verification_status: Literal["approved", "rejected"]

    verification_notes: str | None = Field(
        default=None,
        max_length=500,
    )


class PendingOrganizationResponse(OrganizationBase):
    """Organization information displayed to administrators."""

    id: UUID
    user_id: UUID
    verification_status: Literal[
        "pending",
        "approved",
        "rejected",
    ]
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
