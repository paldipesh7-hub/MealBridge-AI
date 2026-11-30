
from datetime import datetime, timezone
from uuid import UUID

from sqlalchemy.orm import Session

from app.models.user import User
from app.models.donor_organization import DonorOrganization
from app.models.recipient_organization import RecipientOrganization

from app.schemas.organization import (
    DonorOrganizationCreate,
    RecipientOrganizationCreate,
    OrganizationVerificationUpdate,
)


# ==========================================================
# ORGANIZATION REGISTRATION
# ==========================================================

def create_donor_organization(
    db: Session,
    current_user: User,
    organization_data: DonorOrganizationCreate,
) -> DonorOrganization:

    if current_user.role != "donor":
        raise ValueError("Only donor accounts can create donor organizations.")

    existing_organization = (
        db.query(DonorOrganization)
        .filter(DonorOrganization.user_id == current_user.id)
        .first()
    )

    if existing_organization:
        raise ValueError("You already have a donor organization profile.")

    new_organization = DonorOrganization(
        user_id=current_user.id,
        **organization_data.model_dump(),
    )

    try:
        db.add(new_organization)
        db.commit()
        db.refresh(new_organization)

    except Exception:
        db.rollback()
        raise

    return new_organization


def create_recipient_organization(
    db: Session,
    current_user: User,
    organization_data: RecipientOrganizationCreate,
) -> RecipientOrganization:

    if current_user.role != "recipient":
        raise ValueError(
            "Only recipient accounts can create recipient organizations."
        )

    existing_organization = (
        db.query(RecipientOrganization)
        .filter(RecipientOrganization.user_id == current_user.id)
        .first()
    )

    if existing_organization:
        raise ValueError("You already have a recipient organization profile.")

    new_organization = RecipientOrganization(
        user_id=current_user.id,
        **organization_data.model_dump(),
    )

    try:
        db.add(new_organization)
        db.commit()
        db.refresh(new_organization)

    except Exception:
        db.rollback()
        raise

    return new_organization


# ==========================================================
# ORGANIZATION PROFILE RETRIEVAL
# ==========================================================

def get_donor_organization(
    db: Session,
    user_id: UUID,
) -> DonorOrganization | None:

    return (
        db.query(DonorOrganization)
        .filter(DonorOrganization.user_id == user_id)
        .first()
    )


def get_recipient_organization(
    db: Session,
    user_id: UUID,
) -> RecipientOrganization | None:

    return (
        db.query(RecipientOrganization)
        .filter(RecipientOrganization.user_id == user_id)
        .first()
    )


# ==========================================================
# ADMIN: VIEW PENDING ORGANIZATIONS
# ==========================================================

def get_pending_donor_organizations(
    db: Session,
) -> list[DonorOrganization]:

    return (
        db.query(DonorOrganization)
        .filter(
            DonorOrganization.verification_status == "pending"
        )
        .order_by(DonorOrganization.created_at.asc())
        .all()
    )


def get_pending_recipient_organizations(
    db: Session,
) -> list[RecipientOrganization]:

    return (
        db.query(RecipientOrganization)
        .filter(
            RecipientOrganization.verification_status == "pending"
        )
        .order_by(RecipientOrganization.created_at.asc())
        .all()
    )


# ==========================================================
# ADMIN: REVIEW DONOR ORGANIZATION
# ==========================================================

def review_donor_organization(
    db: Session,
    organization_id: UUID,
    admin_user: User,
    review_data: OrganizationVerificationUpdate,
) -> DonorOrganization:

    organization = (
        db.query(DonorOrganization)
        .filter(DonorOrganization.id == organization_id)
        .first()
    )

    if not organization:
        raise ValueError("Donor organization not found.")

    if organization.verification_status != "pending":
        raise ValueError("This organization has already been reviewed.")

    if (
        review_data.verification_status == "rejected"
        and not (review_data.verification_notes or "").strip()
    ):
        raise ValueError("A rejection reason is required.")

    organization.verification_status = review_data.verification_status

    organization.verification_notes = (
        review_data.verification_notes.strip()
        if review_data.verification_notes
        else None
    )

    organization.reviewed_by = admin_user.id
    organization.reviewed_at = datetime.now(timezone.utc)

    try:
        db.commit()
        db.refresh(organization)

    except Exception:
        db.rollback()
        raise

    return organization


# ==========================================================
# ADMIN: REVIEW RECIPIENT ORGANIZATION
# ==========================================================

def review_recipient_organization(
    db: Session,
    organization_id: UUID,
    admin_user: User,
    review_data: OrganizationVerificationUpdate,
) -> RecipientOrganization:

    organization = (
        db.query(RecipientOrganization)
        .filter(RecipientOrganization.id == organization_id)
        .first()
    )

    if not organization:
        raise ValueError("Recipient organization not found.")

    if organization.verification_status != "pending":
        raise ValueError("This organization has already been reviewed.")

    if (
        review_data.verification_status == "rejected"
        and not (review_data.verification_notes or "").strip()
    ):
        raise ValueError("A rejection reason is required.")

    organization.verification_status = review_data.verification_status

    organization.verification_notes = (
        review_data.verification_notes.strip()
        if review_data.verification_notes
        else None
    )

    organization.reviewed_by = admin_user.id
    organization.reviewed_at = datetime.now(timezone.utc)

    try:
        db.commit()
        db.refresh(organization)

    except Exception:
        db.rollback()
        raise

    return organization

# ==========================================================
# ADMIN: VIEW ALL ORGANIZATIONS
# ==========================================================

def get_all_donor_organizations(
    db: Session,
) -> list[DonorOrganization]:

    return (
        db.query(DonorOrganization)
        .order_by(DonorOrganization.created_at.desc())
        .all()
    )


def get_all_recipient_organizations(
    db: Session,
) -> list[RecipientOrganization]:

    return (
        db.query(RecipientOrganization)
        .order_by(RecipientOrganization.created_at.desc())
        .all()
    )
