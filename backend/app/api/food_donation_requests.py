from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.dependencies import get_current_user
from app.db.dependencies import get_db

from app.models.user import User

from app.schemas.food_donation_request import (
    FoodDonationRequestCreate,
    FoodDonationRequestResponse,
)

from app.services.food_donation_request import (
    create_food_donation_request,
    get_my_food_donation_requests,
    get_received_food_donation_requests,
    accept_food_donation_request,
    reject_food_donation_request,
    withdraw_food_donation_request,
)


router = APIRouter(
    prefix="/api/v1/food-donation-requests",
    tags=["Food Donation Requests"],
)


# ==========================================================
# ERROR HANDLER
# ==========================================================

def handle_service_error(error: ValueError) -> HTTPException:
    message = str(error)

    if "only donor" in message.lower() or "only recipient" in message.lower():
        code = status.HTTP_403_FORBIDDEN

    elif "not approved" in message.lower():
        code = status.HTTP_403_FORBIDDEN

    elif "not found" in message.lower():
        code = status.HTTP_404_NOT_FOUND

    elif "already requested" in message.lower():
        code = status.HTTP_409_CONFLICT

    else:
        code = status.HTTP_400_BAD_REQUEST

    return HTTPException(
        status_code=code,
        detail=message,
    )


# ==========================================================
# CREATE REQUEST
# ==========================================================

@router.post(
    "/{donation_id}",
    response_model=FoodDonationRequestResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_request(
    donation_id: UUID,
    request_data: FoodDonationRequestCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        return create_food_donation_request(
            db=db,
            donation_id=donation_id,
            current_user=current_user,
            request_data=request_data,
        )
    except ValueError as error:
        raise handle_service_error(error) from error


# ==========================================================
# GET MY REQUESTS (RECIPIENT)
# ==========================================================

@router.get(
    "/my",
    response_model=list[FoodDonationRequestResponse],
)
def read_my_requests(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        return get_my_food_donation_requests(
            db=db,
            current_user=current_user,
        )
    except ValueError as error:
        raise handle_service_error(error) from error


# ==========================================================
# GET RECEIVED REQUESTS (DONOR)
# ==========================================================

@router.get(
    "/received/{donation_id}",
    response_model=list[FoodDonationRequestResponse],
)
def read_received_requests(
    donation_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        return get_received_food_donation_requests(
            db=db,
            donation_id=donation_id,
            current_user=current_user,
        )
    except ValueError as error:
        raise handle_service_error(error) from error


# ==========================================================
# ACCEPT REQUEST (DONOR)
# ==========================================================

@router.patch(
    "/{request_id}/accept",
    response_model=FoodDonationRequestResponse,
)
def accept_request(
    request_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        return accept_food_donation_request(
            db=db,
            request_id=request_id,
            current_user=current_user,
        )
    except ValueError as error:
        raise handle_service_error(error) from error


# ==========================================================
# REJECT REQUEST (DONOR)
# ==========================================================

@router.patch(
    "/{request_id}/reject",
    response_model=FoodDonationRequestResponse,
)
def reject_request(
    request_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        return reject_food_donation_request(
            db=db,
            request_id=request_id,
            current_user=current_user,
        )
    except ValueError as error:
        raise handle_service_error(error) from error


# ==========================================================
# WITHDRAW REQUEST (RECIPIENT)
# ==========================================================

@router.patch(
    "/{request_id}/withdraw",
    response_model=FoodDonationRequestResponse,
)
def withdraw_request(
    request_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        return withdraw_food_donation_request(
            db=db,
            request_id=request_id,
            current_user=current_user,
        )
    except ValueError as error:
        raise handle_service_error(error) from error