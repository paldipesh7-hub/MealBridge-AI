
from uuid import UUID

from sqlalchemy.orm import Session

from app.models.user import User
from app.models.donor_organization import DonorOrganization
from app.models.food_donation import FoodDonation

from app.schemas.food_donation import (
    FoodDonationCreate,
    FoodDonationUpdate,
)


# ==========================================================
# CREATE FOOD DONATION
# ==========================================================

def create_food_donation(
    db: Session,
    current_user: User,
    donation_data: FoodDonationCreate,
) -> FoodDonation:

    if current_user.role != "donor":
        raise ValueError("Only donor accounts can create food donations.")

    organization = (
        db.query(DonorOrganization)
        .filter(
            DonorOrganization.user_id == current_user.id
        )
        .first()
    )

    if organization is None:
        raise ValueError("Donor organization profile not found.")

    if organization.verification_status != "approved":
        raise ValueError(
            "Your donor organization must be approved before publishing food donations."
        )

    if donation_data.use_by <= donation_data.prepared_at:
        raise ValueError(
            "Food use-by time must be later than preparation time."
        )

    if donation_data.pickup_end <= donation_data.pickup_start:
        raise ValueError(
            "Pickup end time must be later than pickup start time."
        )

    new_donation = FoodDonation(
        donor_organization_id=organization.id,
        **donation_data.model_dump(),
    )

    try:
        db.add(new_donation)
        db.commit()
        db.refresh(new_donation)

    except Exception:
        db.rollback()
        raise

    return new_donation


# ==========================================================
# GET DONOR'S FOOD DONATIONS
# ==========================================================

def get_my_food_donations(
    db: Session,
    current_user: User,
) -> list[FoodDonation]:

    if current_user.role != "donor":
        raise ValueError("Only donor accounts can view their donations.")

    organization = (
        db.query(DonorOrganization)
        .filter(
            DonorOrganization.user_id == current_user.id
        )
        .first()
    )

    if organization is None:
        raise ValueError("Donor organization profile not found.")

    return (
        db.query(FoodDonation)
        .filter(
            FoodDonation.donor_organization_id == organization.id
        )
        .order_by(FoodDonation.created_at.desc())
        .all()
    )


# ==========================================================
# GET AVAILABLE FOOD DONATIONS
# ==========================================================

def get_available_food_donations(
    db: Session,
) -> list[FoodDonation]:

    return (
        db.query(FoodDonation)
        .filter(
            FoodDonation.status == "available"
        )
        .order_by(FoodDonation.created_at.desc())
        .all()
    )


# ==========================================================
# GET FOOD DONATION BY ID
# ==========================================================

def get_food_donation_by_id(
    db: Session,
    donation_id: UUID,
) -> FoodDonation | None:

    return (
        db.query(FoodDonation)
        .filter(
            FoodDonation.id == donation_id
        )
        .first()
    )


# ==========================================================
# UPDATE FOOD DONATION
# ==========================================================

def update_food_donation(
    db: Session,
    donation_id: UUID,
    current_user: User,
    donation_data: FoodDonationUpdate,
) -> FoodDonation:

    if current_user.role != "donor":
        raise ValueError("Only donor accounts can update donations.")

    donation = (
        db.query(FoodDonation)
        .join(DonorOrganization)
        .filter(
            FoodDonation.id == donation_id,
            DonorOrganization.user_id == current_user.id,
        )
        .first()
    )

    if donation is None:
        raise ValueError("Food donation not found.")

    if donation.status != "available":
        raise ValueError(
            "Only available donations can be updated."
        )

    update_data = donation_data.model_dump(
        exclude_unset=True
    )

    for field, value in update_data.items():
        setattr(donation, field, value)

    prepared_at = update_data.get(
        "prepared_at",
        donation.prepared_at,
    )

    use_by = update_data.get(
        "use_by",
        donation.use_by,
    )

    pickup_start = update_data.get(
        "pickup_start",
        donation.pickup_start,
    )

    pickup_end = update_data.get(
        "pickup_end",
        donation.pickup_end,
    )

    if prepared_at is None or use_by is None or use_by <= prepared_at:
        raise ValueError(
            "Food use-by time must be later than preparation time."
        )

    if pickup_start is None or pickup_end is None or pickup_end <= pickup_start:
        raise ValueError(
            "Pickup end time must be later than pickup start time."
        )

    try:
        db.commit()
        db.refresh(donation)

    except Exception:
        db.rollback()
        raise

    return donation


# ==========================================================
# CANCEL FOOD DONATION
# ==========================================================

def cancel_food_donation(
    db: Session,
    donation_id: UUID,
    current_user: User,
) -> FoodDonation:

    if current_user.role != "donor":
        raise ValueError("Only donor accounts can cancel donations.")

    donation = (
        db.query(FoodDonation)
        .join(DonorOrganization)
        .filter(
            FoodDonation.id == donation_id,
            DonorOrganization.user_id == current_user.id,
        )
        .first()
    )

    if donation is None:
        raise ValueError("Food donation not found.")

    if donation.status != "available":
        raise ValueError(
            "Only available donations can be cancelled."
        )

    donation.status = "cancelled"

    try:
        db.commit()
        db.refresh(donation)

    except Exception:
        db.rollback()
        raise

    return donation
