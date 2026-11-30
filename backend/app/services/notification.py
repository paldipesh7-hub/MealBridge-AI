
from datetime import datetime, timezone
from uuid import UUID

from sqlalchemy.orm import Session

from app.models.notification import Notification
from app.models.user import User


# ==========================================================
# CREATE NOTIFICATION
# ==========================================================

def create_notification(
    db: Session,
    user_id: UUID,
    title: str,
    message: str,
    notification_type: str,
    related_entity_type: str | None = None,
    related_entity_id: UUID | None = None,
) -> Notification:

    notification = Notification(
        user_id=user_id,
        title=title,
        message=message,
        notification_type=notification_type,
        related_entity_type=related_entity_type,
        related_entity_id=related_entity_id,
    )

    db.add(notification)

    # No commit here. The calling service owns the transaction.
    return notification


# ==========================================================
# GET MY NOTIFICATIONS
# ==========================================================

def get_my_notifications(
    db: Session,
    current_user: User,
) -> list[Notification]:

    return (
        db.query(Notification)
        .filter(Notification.user_id == current_user.id)
        .order_by(Notification.created_at.desc())
        .limit(100)
        .all()
    )


# ==========================================================
# GET UNREAD NOTIFICATION COUNT
# ==========================================================

def get_unread_count(
    db: Session,
    current_user: User,
) -> int:

    return (
        db.query(Notification)
        .filter(
            Notification.user_id == current_user.id,
            Notification.is_read.is_(False),
        )
        .count()
    )


# ==========================================================
# MARK ONE NOTIFICATION AS READ
# ==========================================================

def mark_notification_read(
    db: Session,
    notification_id: UUID,
    current_user: User,
) -> Notification:

    notification = (
        db.query(Notification)
        .filter(
            Notification.id == notification_id,
            Notification.user_id == current_user.id,
        )
        .first()
    )

    if notification is None:
        raise ValueError("Notification not found.")

    if not notification.is_read:
        notification.is_read = True
        notification.read_at = datetime.now(timezone.utc)
        db.commit()
        db.refresh(notification)

    return notification


# ==========================================================
# MARK ALL NOTIFICATIONS AS READ
# ==========================================================

def mark_all_notifications_read(
    db: Session,
    current_user: User,
) -> int:

    notifications = (
        db.query(Notification)
        .filter(
            Notification.user_id == current_user.id,
            Notification.is_read.is_(False),
        )
        .all()
    )

    read_time = datetime.now(timezone.utc)

    for notification in notifications:
        notification.is_read = True
        notification.read_at = read_time

    if notifications:
        db.commit()

    return len(notifications)
