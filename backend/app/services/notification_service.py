from sqlalchemy.orm import Session
from app.models.notification import Notification
from typing import Optional


def create_notification(
    db: Session,
    user_id: int,
    title: str,
    message: str,
    notif_type: str = "info",
    reference_type: Optional[str] = None,
    reference_id: Optional[int] = None,
) -> Notification:
    notif = Notification(
        user_id=user_id,
        title=title,
        message=message,
        type=notif_type,
        reference_type=reference_type,
        reference_id=reference_id,
    )
    db.add(notif)
    db.commit()
    db.refresh(notif)
    return notif


def notify_new_donation(db: Session, donor_id: int, donation_id: int, donation_title: str):
    create_notification(
        db, donor_id,
        title="Donation Listed",
        message=f"Your donation '{donation_title}' is now live and visible to recipients.",
        notif_type="success",
        reference_type="donation",
        reference_id=donation_id,
    )


def notify_new_request(db: Session, donor_id: int, donation_id: int, requester_name: str):
    create_notification(
        db, donor_id,
        title="New Food Request",
        message=f"{requester_name} has requested your food donation.",
        notif_type="info",
        reference_type="donation",
        reference_id=donation_id,
    )


def notify_request_approved(db: Session, requester_id: int, request_id: int, donation_title: str):
    create_notification(
        db, requester_id,
        title="Request Approved ✅",
        message=f"Your request for '{donation_title}' has been approved. Please arrange collection.",
        notif_type="success",
        reference_type="request",
        reference_id=request_id,
    )


def notify_request_rejected(db: Session, requester_id: int, request_id: int, donation_title: str, reason: str = ""):
    msg = f"Your request for '{donation_title}' was not approved."
    if reason:
        msg += f" Reason: {reason}"
    create_notification(
        db, requester_id,
        title="Request Not Approved",
        message=msg,
        notif_type="warning",
        reference_type="request",
        reference_id=request_id,
    )


def notify_volunteer_assigned(db: Session, volunteer_user_id: int, assignment_id: int, pickup_address: str):
    create_notification(
        db, volunteer_user_id,
        title="New Pickup Assignment",
        message=f"You have been assigned a pickup task. Pickup location: {pickup_address}",
        notif_type="info",
        reference_type="assignment",
        reference_id=assignment_id,
    )


def notify_donation_expired(db: Session, donor_id: int, donation_id: int, donation_title: str):
    create_notification(
        db, donor_id,
        title="Donation Expired",
        message=f"Your donation '{donation_title}' has expired and is no longer visible.",
        notif_type="warning",
        reference_type="donation",
        reference_id=donation_id,
    )


def notify_delivery_confirmed(db: Session, requester_id: int, donation_id: int, donation_title: str):
    create_notification(
        db, requester_id,
        title="Food Delivered ✅",
        message=f"'{donation_title}' has been successfully delivered to you.",
        notif_type="success",
        reference_type="donation",
        reference_id=donation_id,
    )
