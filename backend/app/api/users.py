
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.api.dependencies import get_current_admin, get_current_user
from app.db.dependencies import get_db
from app.models.user import User
from app.schemas.user import UserCreate, UserLogin, UserResponse, Token
from app.services.auth_service import (
    authenticate_user,
    generate_user_token,
)
from app.services.user_service import create_user


# Create the users API router
router = APIRouter(
    prefix="/api/v1/users",
    tags=["Users"],
)


# Request body for activating or deactivating an account
class UserStatusUpdate(BaseModel):
    is_active: bool


@router.post(
    "/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED,
)
def register_user(
    user_data: UserCreate,
    db: Session = Depends(get_db),
):
    """
    Register a new MealBridge AI user.
    """
    try:
        new_user = create_user(
            db=db,
            user_data=user_data,
        )

        return new_user

    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(error),
        ) from error


@router.post(
    "/login",
    response_model=Token,
    status_code=status.HTTP_200_OK,
)
def login_user(
    login_data: UserLogin,
    db: Session = Depends(get_db),
):
    """
    Authenticate a user and return an access token.
    """
    user = authenticate_user(
        db=db,
        email=login_data.email,
        password=login_data.password,
    )

    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    access_token = generate_user_token(user)

    return {
        "access_token": access_token,
        "token_type": "bearer",
    }


@router.get(
    "/me",
    response_model=UserResponse,
    status_code=status.HTTP_200_OK,
)
def get_my_profile(
    current_user: User = Depends(get_current_user),
):
    """
    Return the profile of the currently authenticated user.
    """
    return current_user


# ADMIN: Retrieve all registered users
@router.get(
    "/admin/users",
    status_code=status.HTTP_200_OK,
)
def get_all_users(
    db: Session = Depends(get_db),
    admin_user: User = Depends(get_current_admin),
):
    """
    Return registered users for administrator management.
    Password hashes are never exposed.
    """
    users = (
        db.query(User)
        .order_by(User.created_at.desc())
        .all()
    )

    return {
        "total": len(users),
        "users": [
            {
                "id": str(user.id),
                "full_name": user.full_name,
                "email": user.email,
                "phone": user.phone,
                "role": user.role,
                "is_active": user.is_active,
                "created_at": user.created_at,
            }
            for user in users
        ],
    }


# ADMIN: Activate or deactivate a user account
@router.patch(
    "/admin/users/{user_id}/status",
    status_code=status.HTTP_200_OK,
)
def update_user_status(
    user_id: UUID,
    status_data: UserStatusUpdate,
    db: Session = Depends(get_db),
    admin_user: User = Depends(get_current_admin),
):
    """
    Activate or deactivate a registered user account.
    """

    target_user = (
        db.query(User)
        .filter(User.id == user_id)
        .first()
    )

    if target_user is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found.",
        )

    # Prevent administrators from modifying their own account
    if target_user.id == admin_user.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You cannot change your own account status.",
        )

    # Protect administrator accounts from this operation
    if target_user.role == "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Administrator accounts cannot be modified through this endpoint.",
        )

    target_user.is_active = status_data.is_active

    try:
        db.commit()
        db.refresh(target_user)

    except Exception:
        db.rollback()
        raise

    return {
        "message": (
            "User account activated."
            if target_user.is_active
            else "User account deactivated."
        ),
        "user_id": str(target_user.id),
        "is_active": target_user.is_active,
    }
