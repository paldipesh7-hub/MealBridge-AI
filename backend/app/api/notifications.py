
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.dependencies import get_current_user
from app.db.dependencies import get_db

from app.models.user import User

from app.schemas.notification import (
    NotificationResponse,
    UnreadNotificationCount,
)

from app.services.notification import (
    get_my_notifications,
    get_unread_count,
    mark_notification_read,
    mark_all_notifications_read,
)


router = APIRouter(
    prefix="/api/v1/notifications",
    tags=["Notifications"],
)


# ==========================================================
# ERROR HANDLER
# ==========================================================

def handle_notification_error(error: ValueError) -> HTTPException:
    message = str(error)

    if "not found" in message.lower():
        code = status.HTTP_404_NOT_FOUND
    else:
        code = status.HTTP_400_BAD_REQUEST

    return HTTPException(
        status_code=code,
        detail=message,
    )


# ==========================================================
# GET MY NOTIFICATIONS
# ==========================================================

@router.get(
    "/my",
    response_model=list[NotificationResponse],
)
def read_my_notifications(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return get_my_notifications(
        db=db,
        current_user=current_user,
    )


# ==========================================================
# GET UNREAD COUNT
# ==========================================================

@router.get(
    "/unread-count",
    response_model=UnreadNotificationCount,
)
def read_unread_notification_count(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return {
        "unread_count": get_unread_count(
            db=db,
            current_user=current_user,
        )
    }


# ==========================================================
# MARK ONE NOTIFICATION AS READ
# ==========================================================

@router.patch(
    "/{notification_id}/read",
    response_model=NotificationResponse,
)
def read_notification(
    notification_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        return mark_notification_read(
            db=db,
            notification_id=notification_id,
            current_user=current_user,
        )
    except ValueError as error:
        raise handle_notification_error(error) from error


# ==========================================================
# MARK ALL NOTIFICATIONS AS READ
# ==========================================================

@router.patch("/read-all")
def read_all_notifications(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return {
        "message": "All notifications marked as read.",
        "updated_count": mark_all_notifications_read(
            db=db,
            current_user=current_user,
        ),
    }
