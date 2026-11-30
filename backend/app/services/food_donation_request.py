
from uuid import UUID

from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.models.user import User
from app.models.donor_organization import DonorOrganization
from app.models.recipient_organization import RecipientOrganization
from app.models.food_donation import FoodDonation
from app.models.food_donation_request import FoodDonationRequest
from app.models.pickup import Pickup

from app.schemas.food_donation_request import FoodDonationRequestCreate
from app.services.notification import create_notification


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
        raise ValueError(
            "Your recipient organization must be approved first."
        )

    return organization


# ==========================================================
# HELPER: GET DONOR-OWNED DONATION
# ==========================================================

def _get_donor_donation(
    db: Session,
    donation_id: UUID,
    current_user: User,
    lock: bool = False,
) -> FoodDonation:

    if current_user.role != "donor":
        raise ValueError("Only donor accounts can perform this action.")

    query = (
        db.query(FoodDonation)
        .join(DonorOrganization)
        .filter(
            FoodDonation.id == donation_id,
            DonorOrganization.user_id == current_user.id,
            DonorOrganization.verification_status == "approved",
        )
    )

    if lock:
        query = query.with_for_update()

    donation = query.first()

    if donation is None:
        raise ValueError("Food donation not found.")

    return donation


# ==========================================================
# HELPER: GET RECIPIENT USER ID
# ==========================================================

def _get_recipient_user_id(
    db: Session,
    recipient_organization_id: UUID,
) -> UUID | None:

    organization = (
        db.query(RecipientOrganization)
        .filter(RecipientOrganization.id == recipient_organization_id)
        .first()
    )

    return organization.user_id if organization else None


# ==========================================================
# CREATE FOOD DONATION REQUEST
# ==========================================================

def create_food_donation_request(
    db: Session,
    donation_id: UUID,
    current_user: User,
    request_data: FoodDonationRequestCreate,
) -> FoodDonationRequest:

    recipient = _get_approved_recipient(db, current_user)

    try:
        donation = (
            db.query(FoodDonation)
            .filter(FoodDonation.id == donation_id)
            .with_for_update()
            .first()
        )

        if donation is None:
            raise ValueError("Food donation not found.")

        if donation.status != "available":
            raise ValueError("This food donation is not available.")

        donor_organization = (
            db.query(DonorOrganization)
            .filter(
                DonorOrganization.id == donation.donor_organization_id,
                DonorOrganization.verification_status == "approved",
            )
            .first()
        )

        if donor_organization is None:
            raise ValueError(
                "This donor organization is not approved."
            )

        new_request = FoodDonationRequest(
            food_donation_id=donation.id,
            recipient_organization_id=recipient.id,
            message=request_data.message,
            status="pending",
        )

        db.add(new_request)
        db.flush()

        create_notification(
            db=db,
            user_id=donor_organization.user_id,
            title="New Food Donation Request",
            message=(
                f"{recipient.organization_name} has requested "
                f"your food donation: {donation.food_name}."
            ),
            notification_type="request_received",
            related_entity_type="food_donation_request",
            related_entity_id=new_request.id,
        )

        db.commit()
        db.refresh(new_request)

        return new_request

    except IntegrityError as error:
        db.rollback()
        raise ValueError(
            "Your organization has already requested this donation."
        ) from error

    except Exception:
        db.rollback()
        raise


# ==========================================================
# GET RECIPIENT'S OWN REQUESTS
# ==========================================================

def get_my_food_donation_requests(
    db: Session,
    current_user: User,
) -> list[FoodDonationRequest]:

    recipient = _get_approved_recipient(db, current_user)

    return (
        db.query(FoodDonationRequest)
        .filter(
            FoodDonationRequest.recipient_organization_id == recipient.id
        )
        .order_by(FoodDonationRequest.created_at.desc())
        .all()
    )


# ==========================================================
# GET REQUESTS RECEIVED BY DONOR
# ==========================================================

def get_received_food_donation_requests(
    db: Session,
    donation_id: UUID,
    current_user: User,
) -> list[FoodDonationRequest]:

    donation = _get_donor_donation(
        db=db,
        donation_id=donation_id,
        current_user=current_user,
    )

    return (
        db.query(FoodDonationRequest)
        .filter(
            FoodDonationRequest.food_donation_id == donation.id
        )
        .order_by(FoodDonationRequest.created_at.desc())
        .all()
    )


# ==========================================================
# ACCEPT FOOD DONATION REQUEST
# ==========================================================

def accept_food_donation_request(
    db: Session,
    request_id: UUID,
    current_user: User,
) -> FoodDonationRequest:

    try:
        request_reference = (
            db.query(FoodDonationRequest)
            .filter(FoodDonationRequest.id == request_id)
            .first()
        )

        if request_reference is None:
            raise ValueError("Food donation request not found.")

        donation = _get_donor_donation(
            db=db,
            donation_id=request_reference.food_donation_id,
            current_user=current_user,
            lock=True,
        )

        donation_request = (
            db.query(FoodDonationRequest)
            .filter(
                FoodDonationRequest.id == request_id,
                FoodDonationRequest.food_donation_id == donation.id,
            )
            .with_for_update()
            .first()
        )

        if donation_request is None:
            raise ValueError("Food donation request not found.")

        if donation.status != "available":
            raise ValueError(
                "This donation has already been reserved or is no longer available."
            )

        if donation_request.status != "pending":
            raise ValueError("Only pending requests can be accepted.")

        recipient_approved = (
            db.query(RecipientOrganization.id)
            .filter(
                RecipientOrganization.id
                == donation_request.recipient_organization_id,
                RecipientOrganization.verification_status == "approved",
            )
            .first()
        )

        if recipient_approved is None:
            raise ValueError(
                "The recipient organization is no longer approved."
            )

        donation_request.status = "accepted"
        donation.status = "reserved"

        # Create exactly one pickup record.
        new_pickup = Pickup(
            food_donation_request_id=donation_request.id,
            status="scheduled",
        )
        db.add(new_pickup)

        # Notify the recipient whose request was accepted.
        accepted_recipient_user_id = _get_recipient_user_id(
            db,
            donation_request.recipient_organization_id,
        )

        if accepted_recipient_user_id:
            create_notification(
                db=db,
                user_id=accepted_recipient_user_id,
                title="Food Request Accepted",
                message=(
                    f"Your request for {donation.food_name} "
                    "has been accepted."
                ),
                notification_type="request_accepted",
                related_entity_type="food_donation_request",
                related_entity_id=donation_request.id,
            )

        # Find other pending requests before rejecting them.
        other_pending_requests = (
            db.query(FoodDonationRequest)
            .filter(
                FoodDonationRequest.food_donation_id == donation.id,
                FoodDonationRequest.id != donation_request.id,
                FoodDonationRequest.status == "pending",
            )
            .with_for_update()
            .all()
        )

        for other_request in other_pending_requests:
            other_request.status = "rejected"

            other_recipient_user_id = _get_recipient_user_id(
                db,
                other_request.recipient_organization_id,
            )

            if other_recipient_user_id:
                create_notification(
                    db=db,
                    user_id=other_recipient_user_id,
                    title="Food Request Rejected",
                    message=(
                        f"Your request for {donation.food_name} "
                        "was not selected because another request "
                        "was accepted."
                    ),
                    notification_type="request_rejected",
                    related_entity_type="food_donation_request",
                    related_entity_id=other_request.id,
                )

        db.commit()
        db.refresh(donation_request)

        return donation_request

    except Exception:
        db.rollback()
        raise


# ==========================================================
# REJECT FOOD DONATION REQUEST
# ==========================================================

def reject_food_donation_request(
    db: Session,
    request_id: UUID,
    current_user: User,
) -> FoodDonationRequest:

    try:
        request_reference = (
            db.query(FoodDonationRequest)
            .filter(FoodDonationRequest.id == request_id)
            .first()
        )

        if request_reference is None:
            raise ValueError("Food donation request not found.")

        donation = _get_donor_donation(
            db=db,
            donation_id=request_reference.food_donation_id,
            current_user=current_user,
            lock=True,
        )

        donation_request = (
            db.query(FoodDonationRequest)
            .filter(
                FoodDonationRequest.id == request_id,
                FoodDonationRequest.food_donation_id == donation.id,
            )
            .with_for_update()
            .first()
        )

        if donation_request is None:
            raise ValueError("Food donation request not found.")

        if donation_request.status != "pending":
            raise ValueError("Only pending requests can be rejected.")

        donation_request.status = "rejected"

        recipient_user_id = _get_recipient_user_id(
            db,
            donation_request.recipient_organization_id,
        )

        if recipient_user_id:
            create_notification(
                db=db,
                user_id=recipient_user_id,
                title="Food Request Rejected",
                message=(
                    f"Your request for {donation.food_name} "
                    "has been rejected by the donor."
                ),
                notification_type="request_rejected",
                related_entity_type="food_donation_request",
                related_entity_id=donation_request.id,
            )

        db.commit()
        db.refresh(donation_request)

        return donation_request

    except Exception:
        db.rollback()
        raise


# ==========================================================
# WITHDRAW FOOD DONATION REQUEST
# ==========================================================

def withdraw_food_donation_request(
    db: Session,
    request_id: UUID,
    current_user: User,
) -> FoodDonationRequest:

    recipient = _get_approved_recipient(db, current_user)

    try:
        donation_request = (
            db.query(FoodDonationRequest)
            .filter(
                FoodDonationRequest.id == request_id,
                FoodDonationRequest.recipient_organization_id == recipient.id,
            )
            .with_for_update()
            .first()
        )

        if donation_request is None:
            raise ValueError("Food donation request not found.")

        if donation_request.status != "pending":
            raise ValueError("Only pending requests can be withdrawn.")

        donation_request.status = "withdrawn"

        db.commit()
        db.refresh(donation_request)

        return donation_request

    except Exception:
        db.rollback()
        raise
