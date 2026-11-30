
from datetime import datetime
from typing import Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, EmailStr, Field


# Roles available through public registration
PublicUserRole = Literal["donor", "recipient"]

# All roles supported by the platform
UserRole = Literal["donor", "recipient", "admin"]


# Information required when registering a new user
class UserCreate(BaseModel):
    full_name: str = Field(
        min_length=2,
        max_length=150,
    )

    email: EmailStr

    phone: str | None = Field(
        default=None,
        max_length=20,
    )

    password: str = Field(
        min_length=8,
        max_length=128,
    )

    role: PublicUserRole = "donor"


# Information returned after successful registration
class UserResponse(BaseModel):
    id: UUID
    full_name: str
    email: EmailStr
    phone: str | None
    role: UserRole
    is_active: bool
    email_verified_at: datetime | None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


# Information required when logging in
class UserLogin(BaseModel):
    email: EmailStr

    password: str = Field(
        min_length=1,
        max_length=128,
    )


# Response returned after successful authentication
class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
