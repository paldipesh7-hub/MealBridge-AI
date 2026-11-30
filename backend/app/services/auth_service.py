
from sqlalchemy.orm import Session

from app.models.user import User
from app.core.security import verify_password
from app.core.jwt import create_access_token


def authenticate_user(
    db: Session,
    email: str,
    password: str,
) -> User | None:
    """
    Authenticate a user using email and password.
    """

    # Find the user by email
    user = (
        db.query(User)
        .filter(User.email == email)
        .first()
    )

    # Reject unknown email addresses
    if not user:
        return None

    # Verify the submitted password
    if not verify_password(
        password,
        user.password_hash,
    ):
        return None

    # Reject inactive accounts
    if not user.is_active:
        return None

    return user


def generate_user_token(user: User) -> str:
    """
    Generate an access token for an authenticated user.
    """

    return create_access_token(
        subject=str(user.id)
    )
