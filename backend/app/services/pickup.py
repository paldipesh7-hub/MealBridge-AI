
from datetime import datetime, timezone
from uuid import UUID

from sqlalchemy.orm import Session

from app.models.user import User
from app.models.donor_organization import DonorOrganization
from app.models.recipient_organization import RecipientOrganization
from app.models.food_donation import FoodDonation
from app.models.food_donation_request import FoodDonationRequest
from app.models.pickup import Pickup

from app.services.notification import create_notification


# ==========================================================
# HELPER: GET APPROVED DONOR ORGANIZATION
# ==========================================================

def _get_approved_donor(
    db: Session,
    current_user: User,
) -> DonorOrganization:

    if current_user.role != "donor":
        raise ValueError("Only donor accounts can perform this action.")

    organization = (
        db.query(DonorOrganization)
        .filter(DonorOrganization.user_id == current_user.id)
        .first()
    )

    if organization is None:
        raise ValueError("Donor organization profile not found.")

    if organization.verification_status != "approved":
        raise ValueError("Your donor organization must be approved first.")

    return organization


# ==========================================================
# HELPER: GET APPROVED RECIPIENT ORGANIZATION
# ==========================================================

def _get_approved_recipient(
    db: Session,
    current_user: User,
) -> RecipientOrganization:

    if current_user.role != "recipient":
        raise ValueError("Only recipient accounts can perform this action.")

    organization = (
        db.query(RecipientOrganization)
        .filter(RecipientOrganization.user_id == current_user.id)
        .first()
    )

    if organization is None:
        raise ValueError("Recipient organization profile not found.")

    if organization.verification_status != "approved":
        raise ValueError("Your recipient organization must be approved first.")

    return organization


# ==========================================================
# HELPER: FORMAT PICKUP RESPONSE DATA
# ==========================================================

def _pickup_response_data(
    pickup: Pickup,
    donation: FoodDonation,
) -> dict:

    return {
        "id": pickup.id,
        "food_donation_request_id": pickup.food_donation_request_id,
        "status": pickup.status,
        "ready_at": pickup.ready_at,
        "completed_at": pickup.completed_at,
        "food_name": donation.food_name,
        "pickup_address": donation.pickup_address,
        "pickup_start": donation.pickup_start,
        "pickup_end": donation.pickup_end,
        "quantity": donation.quantity,
        "quantity_unit": donation.quantity_unit,
        "created_at": pickup.created_at,
        "updated_at": pickup.updated_at,
    }


# ==========================================================
# GET PICKUPS FOR CURRENT USER
# ==========================================================

def get_my_pickups(
    db: Session,
    current_user: User,
) -> list[dict]:

    if current_user.role == "donor":
        organization = _get_approved_donor(db, current_user)

        records = (
            db.query(Pickup, FoodDonation)
            .join(
                FoodDonationRequest,
                Pickup.food_donation_request_id == FoodDonationRequest.id,
            )
            .join(
                FoodDonation,
                FoodDonationRequest.food_donation_id == FoodDonation.id,
            )
            .filter(
                FoodDonation.donor_organization_id == organization.id
            )
            .order_by(Pickup.created_at.desc())
            .all()
        )

    elif current_user.role == "recipient":
        organization = _get_approved_recipient(db, current_user)

        records = (
            db.query(Pickup, FoodDonation)
            .join(
                FoodDonationRequest,
                Pickup.food_donation_request_id == FoodDonationRequest.id,
            )
            .join(
                FoodDonation,
                FoodDonationRequest.food_donation_id == FoodDonation.id,
            )
            .filter(
                FoodDonationRequest.recipient_organization_id == organization.id
            )
            .order_by(Pickup.created_at.desc())
            .all()
        )

    else:
        raise ValueError(
            "Only donor and recipient accounts can view pickups."
        )

    return [
        _pickup_response_data(pickup, donation)
        for pickup, donation in records
    ]


# ==========================================================
# MARK PICKUP AS READY (DONOR ONLY)
# ==========================================================

def mark_pickup_ready(
    db: Session,
    pickup_id: UUID,
    current_user: User,
) -> dict:

    organization = _get_approved_donor(db, current_user)

    try:
        pickup_reference = (
            db.query(Pickup)
            .join(
                FoodDonationRequest,
                Pickup.food_donation_request_id == FoodDonationRequest.id,
            )
            .filter(Pickup.id == pickup_id)
            .first()
        )

        if pickup_reference is None:
            raise ValueError("Pickup not found.")

        donation = (
            db.query(FoodDonation)
            .filter(
                FoodDonation.id
                == db.query(FoodDonationRequest.food_donation_id)
                .filter(
                    FoodDonationRequest.id
                    == pickup_reference.food_donation_request_id
                )
                .scalar_subquery(),
                FoodDonation.donor_organization_id == organization.id,
            )
            .with_for_update()
            .first()
        )

        if donation is None:
            raise ValueError("Pickup not found.")

        donation_request = (
            db.query(FoodDonationRequest)
            .filter(
                FoodDonationRequest.id == pickup_reference.food_donation_request_id,
                FoodDonationRequest.food_donation_id == donation.id,
            )
            .with_for_update()
            .first()
        )

        if donation_request is None:
            raise ValueError("Pickup request not found.")

        pickup = (
            db.query(Pickup)
            .filter(Pickup.id == pickup_id)
            .with_for_update()
            .first()
        )

        if pickup is None:
            raise ValueError("Pickup not found.")

        if donation_request.status != "accepted":
            raise ValueError(
                "Only accepted donation requests can be prepared for pickup."
            )

        if pickup.status != "scheduled":
            raise ValueError("Only scheduled pickups can be marked ready.")

        pickup.status = "ready_for_pickup"
        pickup.ready_at = datetime.now(timezone.utc)

        # Notify the recipient within the same transaction.
        recipient_organization = (
            db.query(RecipientOrganization)
            .filter(
                RecipientOrganization.id
                == donation_request.recipient_organization_id
            )
            .first()
        )

        if recipient_organization is not None:
            create_notification(
                db=db,
                user_id=recipient_organization.user_id,
                title="Food Ready for Pickup",
                message=(
                    f"The donor has marked {donation.food_name} "
                    "as ready for pickup."
                ),
                notification_type="pickup_ready",
                related_entity_type="pickup",
                related_entity_id=pickup.id,
            )

        db.commit()
        db.refresh(pickup)

        return _pickup_response_data(pickup, donation)

    except Exception:
        db.rollback()
        raise


# ==========================================================
# CONFIRM PICKUP COMPLETION (RECIPIENT ONLY)
# ==========================================================

def complete_pickup(
    db: Session,
    pickup_id: UUID,
    current_user: User,
) -> dict:

    organization = _get_approved_recipient(db, current_user)

    try:
        pickup_reference = (
            db.query(Pickup)
            .join(
                FoodDonationRequest,
                Pickup.food_donation_request_id == FoodDonationRequest.id,
            )
            .filter(Pickup.id == pickup_id)
            .first()
        )

        if pickup_reference is None:
            raise ValueError("Pickup not found.")

        donation = (
            db.query(FoodDonation)
            .filter(
                FoodDonation.id
                == db.query(FoodDonationRequest.food_donation_id)
                .filter(
                    FoodDonationRequest.id
                    == pickup_reference.food_donation_request_id
                )
                .scalar_subquery(),
            )
            .with_for_update()
            .first()
        )

        if donation is None:
            raise ValueError("Pickup not found.")

        donation_request = (
            db.query(FoodDonationRequest)
            .filter(
                FoodDonationRequest.id == pickup_reference.food_donation_request_id,
                FoodDonationRequest.food_donation_id == donation.id,
                FoodDonationRequest.recipient_organization_id == organization.id,
            )
            .with_for_update()
            .first()
        )

        if donation_request is None:
            raise ValueError("Pickup not found.")

        pickup = (
            db.query(Pickup)
            .filter(Pickup.id == pickup_id)
            .with_for_update()
            .first()
        )

        if pickup is None:
            raise ValueError("Pickup not found.")

        if pickup.status != "ready_for_pickup":
            raise ValueError(
                "Only pickups marked ready can be completed."
            )

        pickup.status = "completed"
        pickup.completed_at = datetime.now(timezone.utc)

        donation.status = "completed"

        # Notify the donor within the same transaction.
        donor_organization = (
            db.query(DonorOrganization)
            .filter(
                DonorOrganization.id == donation.donor_organization_id
            )
            .first()
        )

        if donor_organization is not None:
            create_notification(
                db=db,
                user_id=donor_organization.user_id,
                title="Food Pickup Completed",
                message=(
                    f"The recipient has confirmed collection of "
                    f"{donation.food_name}."
                ),
                notification_type="pickup_completed",
                related_entity_type="pickup",
                related_entity_id=pickup.id,
            )

        db.commit()
        db.refresh(pickup)

        return _pickup_response_data(pickup, donation)

    except Exception:
        db.rollback()
        raise
