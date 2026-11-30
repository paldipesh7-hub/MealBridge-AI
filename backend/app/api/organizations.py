from app.models.user import User
from app.models.donor_organization import DonorOrganization
from app.models.recipient_organization import RecipientOrganization
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.dependencies import get_current_user, get_current_admin
from app.db.dependencies import get_db
from app.models.user import User

from app.schemas.organization import (
    DonorOrganizationCreate,
    DonorOrganizationResponse,
    RecipientOrganizationCreate,
    RecipientOrganizationResponse,
    OrganizationVerificationUpdate,
    PendingOrganizationResponse,
)

from app.services.organization_service import (
    create_donor_organization,
    create_recipient_organization,
    get_donor_organization,
    get_recipient_organization,
    get_pending_donor_organizations,
    get_pending_recipient_organizations,
    get_all_donor_organizations,
    get_all_recipient_organizations,
    review_donor_organization,
    review_recipient_organization,
)


router = APIRouter(
    prefix="/api/v1/organizations",
    tags=["Organizations"],
)


# ==========================================================
# DONOR ORGANIZATION REGISTRATION
# ==========================================================

@router.post(
    "/donor",
    response_model=DonorOrganizationResponse,
    status_code=status.HTTP_201_CREATED,
)
def register_donor_organization(
    organization_data: DonorOrganizationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        return create_donor_organization(
            db=db,
            current_user=current_user,
            organization_data=organization_data,
        )

    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN
            if current_user.role != "donor"
            else status.HTTP_409_CONFLICT,
            detail=str(error),
        ) from error


# ==========================================================
# RECIPIENT ORGANIZATION REGISTRATION
# ==========================================================

@router.post(
    "/recipient",
    response_model=RecipientOrganizationResponse,
    status_code=status.HTTP_201_CREATED,
)
def register_recipient_organization(
    organization_data: RecipientOrganizationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        return create_recipient_organization(
            db=db,
            current_user=current_user,
            organization_data=organization_data,
        )

    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN
            if current_user.role != "recipient"
            else status.HTTP_409_CONFLICT,
            detail=str(error),
        ) from error


# ==========================================================
# GET MY DONOR ORGANIZATION
# ==========================================================

@router.get(
    "/donor/me",
    response_model=DonorOrganizationResponse,
)
def read_my_donor_organization(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if current_user.role != "donor":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only donor accounts can access donor organization profiles.",
        )

    organization = get_donor_organization(
        db=db,
        user_id=current_user.id,
    )

    if organization is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Donor organization profile not found.",
        )

    return organization


# ==========================================================
# GET MY RECIPIENT ORGANIZATION
# ==========================================================

@router.get(
    "/recipient/me",
    response_model=RecipientOrganizationResponse,
)
def read_my_recipient_organization(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if current_user.role != "recipient":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only recipient accounts can access recipient organization profiles.",
        )

    organization = get_recipient_organization(
        db=db,
        user_id=current_user.id,
    )

    if organization is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Recipient organization profile not found.",
        )

    return organization


# ==========================================================
# ADMIN: VIEW PENDING DONOR ORGANIZATIONS
# ==========================================================

@router.get(
    "/admin/organizations/donors/pending",
    response_model=list[PendingOrganizationResponse],
    tags=["Admin - Organization Verification"],
)
def admin_get_pending_donors(
    db: Session = Depends(get_db),
    admin_user: User = Depends(get_current_admin),
):
    return get_pending_donor_organizations(db=db)


# ==========================================================
# ADMIN: VIEW PENDING RECIPIENT ORGANIZATIONS
# ==========================================================

@router.get(
    "/admin/organizations/recipients/pending",
    response_model=list[PendingOrganizationResponse],
    tags=["Admin - Organization Verification"],
)
def admin_get_pending_recipients(
    db: Session = Depends(get_db),
    admin_user: User = Depends(get_current_admin),
):
    return get_pending_recipient_organizations(db=db)


# ==========================================================
# ADMIN: REVIEW DONOR ORGANIZATION
# ==========================================================

@router.patch(
    "/admin/organizations/donors/{organization_id}/verification",
    response_model=DonorOrganizationResponse,
    tags=["Admin - Organization Verification"],
)
def admin_review_donor_organization(
    organization_id: UUID,
    review_data: OrganizationVerificationUpdate,
    db: Session = Depends(get_db),
    admin_user: User = Depends(get_current_admin),
):
    try:
        return review_donor_organization(
            db=db,
            organization_id=organization_id,
            admin_user=admin_user,
            review_data=review_data,
        )

    except ValueError as error:
        message = str(error)

        raise HTTPException(
            status_code=(
                status.HTTP_404_NOT_FOUND
                if "not found" in message.lower()
                else status.HTTP_409_CONFLICT
            ),
            detail=message,
        ) from error


# ==========================================================
# ADMIN: REVIEW RECIPIENT ORGANIZATION
# ==========================================================

@router.patch(
    "/admin/organizations/recipients/{organization_id}/verification",
    response_model=RecipientOrganizationResponse,
    tags=["Admin - Organization Verification"],
)
def admin_review_recipient_organization(
    organization_id: UUID,
    review_data: OrganizationVerificationUpdate,
    db: Session = Depends(get_db),
    admin_user: User = Depends(get_current_admin),
):
    try:
        return review_recipient_organization(
            db=db,
            organization_id=organization_id,
            admin_user=admin_user,
            review_data=review_data,
        )

    except ValueError as error:
        message = str(error)

        raise HTTPException(
            status_code=(
                status.HTTP_404_NOT_FOUND
                if "not found" in message.lower()
                else status.HTTP_409_CONFLICT
            ),
            detail=message,
        ) from error

# ==========================================================
# ADMIN: VIEW ALL DONOR ORGANIZATIONS
# ==========================================================

@router.get(
    "/admin/organizations/donors",
    response_model=list[DonorOrganizationResponse],
    tags=["Admin - Organization Management"],
)
def admin_get_all_donors(
    db: Session = Depends(get_db),
    admin_user: User = Depends(get_current_admin),
):
    return get_all_donor_organizations(db=db)


# ==========================================================
# ADMIN: VIEW ALL RECIPIENT ORGANIZATIONS
# ==========================================================

@router.get(
    "/admin/organizations/recipients",
    response_model=list[RecipientOrganizationResponse],
    tags=["Admin - Organization Management"],
)
def admin_get_all_recipients(
    db: Session = Depends(get_db),
    admin_user: User = Depends(get_current_admin),
):
    return get_all_recipient_organizations(db=db)


@router.get("/admin/statistics")
def get_admin_statistics(
    db: Session = Depends(get_db),
    admin_user: User = Depends(get_current_admin),
):
    total_users = db.query(User).count()

    active_users = (
        db.query(User)
        .filter(User.is_active.is_(True))
        .count()
    )

    total_donors = db.query(DonorOrganization).count()

    total_recipients = db.query(RecipientOrganization).count()

    pending_donors = (
        db.query(DonorOrganization)
        .filter(
            DonorOrganization.verification_status == "pending"
        )
        .count()
    )

    pending_recipients = (
        db.query(RecipientOrganization)
        .filter(
            RecipientOrganization.verification_status == "pending"
        )
        .count()
    )

    return {
        "total_users": total_users,
        "active_users": active_users,
        "total_organizations": total_donors + total_recipients,
        "total_donors": total_donors,
        "total_recipients": total_recipients,
        "pending_verifications": pending_donors + pending_recipients,
        "food_donations": None,
    }
