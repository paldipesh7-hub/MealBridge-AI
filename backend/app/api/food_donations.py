
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.dependencies import get_current_user
from app.db.dependencies import get_db

from app.models.user import User
from app.models.food_donation import FoodDonation
from app.models.donor_organization import DonorOrganization

from app.schemas.food_donation import (
    FoodDonationCreate,
    FoodDonationUpdate,
    FoodDonationResponse,
)

from app.services.food_donation import (
    create_food_donation,
    get_my_food_donations,
    get_available_food_donations,
    get_food_donation_by_id,
    update_food_donation,
    cancel_food_donation,
)


router = APIRouter(
    prefix="/api/v1/food-donations",
    tags=["Food Donations"],
)


# ==========================================================
# CREATE FOOD DONATION
# ==========================================================

@router.post(
    "/",
    response_model=FoodDonationResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_donation(
    donation_data: FoodDonationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        return create_food_donation(
            db=db,
            current_user=current_user,
            donation_data=donation_data,
        )

    except ValueError as error:
        message = str(error)

        raise HTTPException(
            status_code=(
                status.HTTP_403_FORBIDDEN
                if "only donor" in message.lower()
                or "must be approved" in message.lower()
                else status.HTTP_404_NOT_FOUND
                if "not found" in message.lower()
                else status.HTTP_400_BAD_REQUEST
            ),
            detail=message,
        ) from error


# ==========================================================
# GET MY FOOD DONATIONS
# ==========================================================

@router.get(
    "/my",
    response_model=list[FoodDonationResponse],
)
def read_my_donations(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        return get_my_food_donations(
            db=db,
            current_user=current_user,
        )

    except ValueError as error:
        message = str(error)

        raise HTTPException(
            status_code=(
                status.HTTP_403_FORBIDDEN
                if "only donor" in message.lower()
                else status.HTTP_404_NOT_FOUND
            ),
            detail=message,
        ) from error


# ==========================================================
# GET AVAILABLE FOOD DONATIONS
# ==========================================================

@router.get(
    "/available",
    response_model=list[FoodDonationResponse],
)
def read_available_donations(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if current_user.role not in ("recipient", "admin"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only recipient accounts can browse available food donations.",
        )

    return get_available_food_donations(db=db)


# ==========================================================
# GET FOOD DONATION DETAILS
# ==========================================================

@router.get(
    "/{donation_id}",
    response_model=FoodDonationResponse,
)
def read_donation_details(
    donation_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    donation = get_food_donation_by_id(
        db=db,
        donation_id=donation_id,
    )

    if donation is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Food donation not found.",
        )

    if current_user.role == "admin":
        return donation

    if current_user.role == "donor":
        owns_donation = (
            db.query(FoodDonation)
            .join(DonorOrganization)
            .filter(
                FoodDonation.id == donation_id,
                DonorOrganization.user_id == current_user.id,
            )
            .first()
        )

        if owns_donation is None:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You cannot access another donor's donation.",
            )

        return donation

    if current_user.role == "recipient":
        if donation.status != "available":
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="This food donation is not available.",
            )

        return donation

    raise HTTPException(
        status_code=status.HTTP_403_FORBIDDEN,
        detail="You do not have permission to view this donation.",
    )


# ==========================================================
# UPDATE FOOD DONATION
# ==========================================================

@router.patch(
    "/{donation_id}",
    response_model=FoodDonationResponse,
)
def edit_donation(
    donation_id: UUID,
    donation_data: FoodDonationUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        return update_food_donation(
            db=db,
            donation_id=donation_id,
            current_user=current_user,
            donation_data=donation_data,
        )

    except ValueError as error:
        message = str(error)

        raise HTTPException(
            status_code=(
                status.HTTP_403_FORBIDDEN
                if "only donor" in message.lower()
                else status.HTTP_404_NOT_FOUND
                if "not found" in message.lower()
                else status.HTTP_400_BAD_REQUEST
            ),
            detail=message,
        ) from error


# ==========================================================
# CANCEL FOOD DONATION
# ==========================================================

@router.patch(
    "/{donation_id}/cancel",
    response_model=FoodDonationResponse,
)
def cancel_donation(
    donation_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        return cancel_food_donation(
            db=db,
            donation_id=donation_id,
            current_user=current_user,
        )

    except ValueError as error:
        message = str(error)

        raise HTTPException(
            status_code=(
                status.HTTP_403_FORBIDDEN
                if "only donor" in message.lower()
                else status.HTTP_404_NOT_FOUND
                if "not found" in message.lower()
                else status.HTTP_400_BAD_REQUEST
            ),
            detail=message,
        ) from error
