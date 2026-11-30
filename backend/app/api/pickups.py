
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.dependencies import get_current_user
from app.db.dependencies import get_db

from app.models.user import User

from app.schemas.pickup import PickupResponse

from app.services.pickup import (
    get_my_pickups,
    mark_pickup_ready,
    complete_pickup,
)


router = APIRouter(
    prefix="/api/v1/pickups",
    tags=["Pickup Tracking"],
)


# ==========================================================
# ERROR HANDLER
# ==========================================================

def handle_pickup_error(error: ValueError) -> HTTPException:
    message = str(error)

    if (
        "only donor" in message.lower()
        or "only recipient" in message.lower()
        or "must be approved" in message.lower()
    ):
        code = status.HTTP_403_FORBIDDEN

    elif "not found" in message.lower():
        code = status.HTTP_404_NOT_FOUND

    else:
        code = status.HTTP_400_BAD_REQUEST

    return HTTPException(
        status_code=code,
        detail=message,
    )


# ==========================================================
# GET MY PICKUPS (DONOR + RECIPIENT)
# ==========================================================

@router.get(
    "/my",
    response_model=list[PickupResponse],
)
def read_my_pickups(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        return get_my_pickups(
            db=db,
            current_user=current_user,
        )
    except ValueError as error:
        raise handle_pickup_error(error) from error


# ==========================================================
# MARK PICKUP READY (DONOR)
# ==========================================================

@router.patch(
    "/{pickup_id}/ready",
    response_model=PickupResponse,
)
def ready_pickup(
    pickup_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        return mark_pickup_ready(
            db=db,
            pickup_id=pickup_id,
            current_user=current_user,
        )
    except ValueError as error:
        raise handle_pickup_error(error) from error


# ==========================================================
# COMPLETE PICKUP (RECIPIENT)
# ==========================================================

@router.patch(
    "/{pickup_id}/complete",
    response_model=PickupResponse,
)
def confirm_pickup_completion(
    pickup_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        return complete_pickup(
            db=db,
            pickup_id=pickup_id,
            current_user=current_user,
        )
    except ValueError as error:
        raise handle_pickup_error(error) from error
