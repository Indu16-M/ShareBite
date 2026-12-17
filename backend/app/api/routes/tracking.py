"""
Tracking endpoint — full donation visibility for donors + live volunteer location.
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.user import User, UserRole
from app.models.food import FoodDonation
from app.models.request import FoodRequest, RequestStatus
from app.models.volunteer import PickupAssignment, Volunteer, DeliveryRecord
from app.models.organization import Organization
from typing import Optional
import math

router = APIRouter(prefix="/tracking", tags=["Tracking"])


# ── Volunteer sends their GPS location ───────────────────────────────────────

@router.put("/volunteer/location")
def update_volunteer_location(
    lat: float,
    lng: float,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Volunteer updates their live GPS coordinates every 30 seconds."""
    if current_user.role.value != "volunteer":
        raise HTTPException(status_code=403, detail="Only volunteers can update location")

    vol = db.query(Volunteer).filter(Volunteer.user_id == current_user.id).first()
    if not vol:
        vol = Volunteer(user_id=current_user.id, is_available=True, total_deliveries=0)
        db.add(vol)

    vol.current_lat = lat
    vol.current_lng = lng
    db.commit()
    return {"message": "Location updated", "lat": lat, "lng": lng}


# ── Donor/recipient gets full tracking info ───────────────────────────────────

@router.get("/donation/{donation_id}")
def track_donation(
    donation_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    donation = db.query(FoodDonation).filter(FoodDonation.id == donation_id).first()
    if not donation:
        raise HTTPException(status_code=404, detail="Donation not found")

    # Donor, admin, or the approved requester can view tracking
    if donation.donor_id != current_user.id and current_user.role.value != "admin":
        # Also allow the recipient who requested it
        req_check = db.query(FoodRequest).filter(
            FoodRequest.donation_id == donation_id,
            FoodRequest.requester_id == current_user.id
        ).first()
        if not req_check:
            raise HTTPException(status_code=403, detail="Access denied")

    # Get latest active request
    request = db.query(FoodRequest).filter(
        FoodRequest.donation_id == donation_id,
    ).order_by(FoodRequest.created_at.desc()).first()

    # Receiver info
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
            if requester.role.value == "ngo":
                org = db.query(Organization).filter(Organization.user_id == requester.id).first()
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

    # Assignment + volunteer (with live location)
    assignment = None
    volunteer_info = None
    delivery_info = None

    if request:
        assignment = db.query(PickupAssignment).filter(
            PickupAssignment.request_id == request.id
        ).order_by(PickupAssignment.assigned_at.desc()).first()

        if assignment:
            vol = db.query(Volunteer).filter(Volunteer.id == assignment.volunteer_id).first()
            if vol:
                vol_user = db.query(User).filter(User.id == vol.user_id).first()
                vol_profile = vol_user.profile if vol_user else None

                # Calculate distance from donor to volunteer (if both have coords)
                distance_to_donor = None
                distance_to_recipient = None
                if vol.current_lat and vol.current_lng:
                    if donation.pickup_lat and donation.pickup_lng:
                        distance_to_donor = round(_haversine(
                            vol.current_lat, vol.current_lng,
                            donation.pickup_lat, donation.pickup_lng
                        ), 2)
                    if receiver_info and receiver_info.get("latitude") and receiver_info.get("longitude"):
                        distance_to_recipient = round(_haversine(
                            vol.current_lat, vol.current_lng,
                            receiver_info["latitude"], receiver_info["longitude"]
                        ), 2)

                volunteer_info = {
                    "id": vol.id,
                    "name": vol_profile.full_name if vol_profile else "Volunteer",
                    "phone": vol_profile.phone if vol_profile else None,
                    "total_deliveries": vol.total_deliveries,
                    "is_available": vol.is_available,
                    # Live location
                    "current_lat": vol.current_lat,
                    "current_lng": vol.current_lng,
                    "location_live": vol.current_lat is not None,
                    "distance_to_donor_km": distance_to_donor,
                    "distance_to_recipient_km": distance_to_recipient,
                    "eta_minutes_donor": round(distance_to_donor / 0.5) if distance_to_donor else None,
                    "eta_minutes_recipient": round(distance_to_recipient / 0.5) if distance_to_recipient else None,
                }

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
        "map_pins": _build_map_pins(donation, volunteer_info, receiver_info),
    }


def _build_map_pins(donation, volunteer_info, receiver_info):
    """Build the 3 map pins for the live tracking map."""
    pins = []

    # Green pin — donor pickup location
    if donation.pickup_lat and donation.pickup_lng:
        pins.append({
            "type": "donor",
            "label": "Pickup Location",
            "lat": donation.pickup_lat,
            "lng": donation.pickup_lng,
            "color": "green",
            "icon": "📍",
            "description": donation.pickup_address,
        })

    # Blue pin — volunteer live location
    if volunteer_info and volunteer_info.get("current_lat") and volunteer_info.get("current_lng"):
        eta = volunteer_info.get("eta_minutes_donor")
        pins.append({
            "type": "volunteer",
            "label": f"Volunteer — {volunteer_info['name']}",
            "lat": volunteer_info["current_lat"],
            "lng": volunteer_info["current_lng"],
            "color": "blue",
            "icon": "🚴",
            "description": f"Live location · {f'~{eta} min away' if eta else 'En route'}",
            "is_live": True,
        })

    # Red pin — recipient/NGO location
    if receiver_info and receiver_info.get("latitude") and receiver_info.get("longitude"):
        name = receiver_info.get("full_name", "Recipient")
        pins.append({
            "type": "recipient",
            "label": f"Delivery — {name}",
            "lat": receiver_info["latitude"],
            "lng": receiver_info["longitude"],
            "color": "red",
            "icon": "🏠",
            "description": receiver_info.get("address") or receiver_info.get("city") or "Delivery location",
        })

    return pins


def _haversine(lat1, lon1, lat2, lon2):
    R = 6371.0
    phi1, phi2 = math.radians(lat1), math.radians(lat2)
    dphi = math.radians(lat2 - lat1)
    dl   = math.radians(lon2 - lon1)
    a = math.sin(dphi/2)**2 + math.cos(phi1)*math.cos(phi2)*math.sin(dl/2)**2
    return R * 2 * math.atan2(math.sqrt(a), math.sqrt(1-a))


def _build_timeline(donation, request, assignment, delivery):
    return [
        {"step":1,"label":"Donation Created","description":"Your food donation was listed.","done":True,"timestamp":donation.created_at.isoformat(),"icon":"🍽️"},
        {"step":2,"label":"Request Received","description":"Someone requested your food donation.","done":request is not None,"timestamp":request.requested_at.isoformat() if request else None,"icon":"📩"},
        {"step":3,"label":"Request Approved","description":"You approved the food request.","done":request is not None and request.status.value in ["approved","collected","completed"],"timestamp":request.approved_at.isoformat() if request and request.approved_at else None,"icon":"✅"},
        {"step":4,"label":"Volunteer Assigned","description":"A volunteer has been assigned.","done":assignment is not None,"timestamp":assignment.assigned_at.isoformat() if assignment and assignment.assigned_at else None,"icon":"🚴"},
        {"step":5,"label":"Pickup In Progress","description":"Volunteer is heading to collect the food.","done":assignment is not None and assignment.status.value in ["pickup_in_progress","collected","delivering","delivered"],"timestamp":None,"icon":"🚚"},
        {"step":6,"label":"Food Collected","description":"Food has been picked up.","done":assignment is not None and assignment.status.value in ["collected","delivering","delivered"],"timestamp":assignment.pickup_at.isoformat() if assignment and assignment.pickup_at else None,"icon":"📦"},
        {"step":7,"label":"Delivered","description":"Food has been delivered to the recipient.","done":assignment is not None and assignment.status.value == "delivered","timestamp":assignment.delivered_at.isoformat() if assignment and assignment.delivered_at else None,"icon":"🎉"},
    ]
