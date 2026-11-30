
from sqlalchemy.orm import Session

from app.models.user import User
from app.schemas.user import UserCreate
from app.core.security import hash_password


def get_user_by_email(
    db: Session,
    email: str,
) -> User | None:
    """
    Find an existing user using their email address.
    """
    return (
        db.query(User)
        .filter(User.email == email)
        .first()
    )


def create_user(
    db: Session,
    user_data: UserCreate,
) -> User:
    """
    Create and save a new user account.
    """

    # Check whether the email is already registered
    existing_user = get_user_by_email(
        db,
        user_data.email,
    )

    if existing_user:
        raise ValueError("Email is already registered.")

    # Hash the password before storing it
    hashed_password = hash_password(
        user_data.password
    )

    # Prepare the new user record
    new_user = User(
        full_name=user_data.full_name,
        email=user_data.email,
        phone=user_data.phone,
        password_hash=hashed_password,

        # Save the selected registration role
        role=user_data.role,
    )

    try:
        # Save the new user
        db.add(new_user)
        db.commit()
        db.refresh(new_user)

    except Exception:
        db.rollback()
        raise

    return new_user
