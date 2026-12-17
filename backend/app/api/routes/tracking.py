"""
Tracking endpoint — gives the donor full visibility into who received
their food and where it is in the delivery pipeline.
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload
from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.user import User, UserRole
from app.models.food import FoodDonation
from app.models.request import FoodRequest, RequestStatus
from app.models.volunteer import PickupAssignment, Volunteer, DeliveryRecord
from app.models.organization import Organization
from typing import Optional

router = APIRouter(prefix="/tracking", tags=["Tracking"])


@router.get("/donation/{donation_id}")
def track_donation(
    donation_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Returns full tracking info for a donation.
    Only the donor who created it can access this.
    """
    donation = db.query(FoodDonation).filter(
        FoodDonation.id == donation_id
    ).first()

    if not donation:
        raise HTTPException(status_code=404, detail="Donation not found")

    # Only the donor or admin can track
    if donation.donor_id != current_user.id and current_user.role != UserRole.admin:
        raise HTTPException(status_code=403, detail="Access denied")

    # Get the approved/active request
    request = db.query(FoodRequest).filter(
        FoodRequest.donation_id == donation_id,
        FoodRequest.status.in_([
            RequestStatus.approved,
            RequestStatus.collected,
            RequestStatus.completed,
        ])
    ).order_by(FoodRequest.created_at.desc()).first()

    # Also check pending request
    if not request:
        request = db.query(FoodRequest).filter(
            FoodRequest.donation_id == donation_id,
        ).order_by(FoodRequest.created_at.desc()).first()

    # Build receiver info
    receiver_info = None
    org_info = None

    if request:
        requester = db.query(User).filter(User.id == request.requester_id).first()
        if requester:
            profile = requester.profile
            receiver_info = {
                "id": requester.id,
                "email": requester.email,
                "role": requester.role.value,
                "full_name": profile.full_name if profile else "Unknown",
                "phone": profile.phone if profile else None,
                "city": profile.city if profile else None,
                "address": profile.address if profile else None,
                "latitude": profile.latitude if profile else None,
                "longitude": profile.longitude if profile else None,
            }

        # NGO info if applicable
        if request.org_id:
            org = db.query(Organization).filter(
                Organization.id == request.org_id
            ).first()
            if org:
                org_info = {
                    "id": org.id,
                    "name": org.org_name,
                    "type": org.org_type,
                    "status": org.status.value,
                    "address": org.address,
                    "contact_email": org.contact_email,
                    "contact_phone": org.contact_phone,
                    "latitude": org.latitude,
                    "longitude": org.longitude,
                    "registration_number": org.registration_number,
                }
        elif requester and requester.role.value == "ngo":
            org = db.query(Organization).filter(
                Organization.user_id == requester.id
            ).first()
            if org:
                org_info = {
                    "id": org.id,
                    "name": org.org_name,
                    "type": org.org_type,
                    "status": org.status.value,
                    "address": org.address,
                    "contact_email": org.contact_email,
                    "contact_phone": org.contact_phone,
                    "latitude": org.latitude,
                    "longitude": org.longitude,
                    "registration_number": org.registration_number,
                }

    # Get volunteer / assignment info
    assignment = None
    volunteer_info = None
    delivery_info = None

    if request:
        assignment = db.query(PickupAssignment).filter(
            PickupAssignment.request_id == request.id
        ).order_by(PickupAssignment.assigned_at.desc()).first()

        if assignment:
            vol = db.query(Volunteer).filter(
                Volunteer.id == assignment.volunteer_id
            ).first()
            if vol:
                vol_user = db.query(User).filter(User.id == vol.user_id).first()
                vol_profile = vol_user.profile if vol_user else None
                volunteer_info = {
                    "id": vol.id,
                    "name": vol_profile.full_name if vol_profile else "Volunteer",
                    "phone": vol_profile.phone if vol_profile else None,
                    "total_deliveries": vol.total_deliveries,
                    "is_available": vol.is_available,
                }

            # Delivery record
            delivery = db.query(DeliveryRecord).filter(
                DeliveryRecord.assignment_id == assignment.id
            ).first()
            if delivery:
                delivery_info = {
                    "collected_at": delivery.collected_at.isoformat() if delivery.collected_at else None,
                    "delivered_at": delivery.delivered_at.isoformat() if delivery.delivered_at else None,
                    "proof_image_url": delivery.proof_image_url,
                    "status": delivery.status,
                    "notes": delivery.notes,
                }

    # Build status timeline
    timeline = _build_timeline(donation, request, assignment, delivery_info)

    return {
        "donation": {
            "id": donation.id,
            "title": donation.title,
            "quantity": donation.quantity,
            "quantity_unit": donation.quantity_unit,
            "status": donation.status.value,
            "pickup_address": donation.pickup_address,
            "pickup_lat": donation.pickup_lat,
            "pickup_lng": donation.pickup_lng,
            "collection_deadline": donation.collection_deadline.isoformat(),
            "created_at": donation.created_at.isoformat(),
        },
        "request": {
            "id": request.id,
            "status": request.status.value,
            "quantity_requested": request.quantity_requested,
            "requested_at": request.requested_at.isoformat(),
            "approved_at": request.approved_at.isoformat() if request.approved_at else None,
            "notes": request.notes,
        } if request else None,
        "receiver": receiver_info,
        "organization": org_info,
        "volunteer": volunteer_info,
        "assignment": {
            "id": assignment.id,
            "status": assignment.status.value,
            "assigned_at": assignment.assigned_at.isoformat() if assignment.assigned_at else None,
            "pickup_at": assignment.pickup_at.isoformat() if assignment.pickup_at else None,
            "delivered_at": assignment.delivered_at.isoformat() if assignment.delivered_at else None,
        } if assignment else None,
        "delivery": delivery_info,
        "timeline": timeline,
    }


def _build_timeline(donation, request, assignment, delivery):
    """Build an ordered status timeline with timestamps and completion flags."""
    steps = [
        {
            "step": 1,
            "label": "Donation Created",
            "description": "Your food donation was listed on ShareBite.",
            "done": True,
            "timestamp": donation.created_at.isoformat(),
            "icon": "🍽️",
        },
        {
            "step": 2,
            "label": "Request Received",
            "description": "Someone requested your food donation.",
            "done": request is not None,
            "timestamp": request.requested_at.isoformat() if request else None,
            "icon": "📩",
        },
        {
            "step": 3,
            "label": "Request Approved",
            "description": "You approved the food request.",
            "done": request is not None and request.status.value in [
                "approved", "collected", "completed"
            ],
            "timestamp": request.approved_at.isoformat() if request and request.approved_at else None,
            "icon": "✅",
        },
        {
            "step": 4,
            "label": "Volunteer Assigned",
            "description": "A volunteer has been assigned to pick up your food.",
            "done": assignment is not None,
            "timestamp": assignment.assigned_at.isoformat() if assignment and assignment.assigned_at else None,
            "icon": "🚴",
        },
        {
            "step": 5,
            "label": "Pickup In Progress",
            "description": "Volunteer is on the way to collect the food.",
            "done": assignment is not None and assignment.status.value in [
                "pickup_in_progress", "collected", "delivering", "delivered"
            ],
            "timestamp": None,
            "icon": "🚚",
        },
        {
            "step": 6,
            "label": "Food Collected",
            "description": "Food has been picked up from your location.",
            "done": assignment is not None and assignment.status.value in [
                "collected", "delivering", "delivered"
            ],
            "timestamp": assignment.pickup_at.isoformat() if assignment and assignment.pickup_at else None,
            "icon": "📦",
        },
        {
            "step": 7,
            "label": "Delivered to Recipient",
            "description": "Food has been delivered to the recipient.",
            "done": assignment is not None and assignment.status.value == "delivered",
            "timestamp": assignment.delivered_at.isoformat() if assignment and assignment.delivered_at else None,
            "icon": "🎉",
        },
    ]
    return steps
