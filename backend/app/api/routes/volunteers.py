from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session, joinedload
from datetime import datetime, timezone
from typing import Optional
import math
from app.core.database import get_db
from app.core.dependencies import get_current_user, require_role
from app.models.user import User, UserRole
from app.models.volunteer import Volunteer, PickupAssignment, AssignmentStatus, DeliveryRecord
from app.models.request import FoodRequest, RequestStatus
from app.models.food import FoodDonation, DonationStatus
from app.schemas.volunteer import (
    VolunteerProfileCreate,
    VolunteerProfileUpdate,
    VolunteerResponse,
    PickupAssignmentCreate,
    PickupAssignmentUpdate,
    PickupAssignmentResponse,
)
from app.services.notification_service import notify_volunteer_assigned, notify_delivery_confirmed

router = APIRouter(prefix="/volunteers", tags=["Volunteers"])


@router.post("/register", response_model=VolunteerResponse, status_code=201)
def register_volunteer(
    payload: VolunteerProfileCreate,
    current_user: User = Depends(require_role(UserRole.volunteer)),
    db: Session = Depends(get_db),
):
    existing = db.query(Volunteer).filter(Volunteer.user_id == current_user.id).first()
    if existing:
        raise HTTPException(status_code=400, detail="Volunteer profile already exists")
    vol = Volunteer(user_id=current_user.id, **payload.model_dump())
    db.add(vol)
    db.commit()
    db.refresh(vol)
    return vol


@router.get("/me", response_model=VolunteerResponse)
def get_volunteer_profile(
    current_user: User = Depends(require_role(UserRole.volunteer)),
    db: Session = Depends(get_db),
):
    vol = db.query(Volunteer).filter(Volunteer.user_id == current_user.id).first()
    if not vol:
        # Auto-create
        vol = Volunteer(user_id=current_user.id, is_available=True, total_deliveries=0)
        db.add(vol)
        db.commit()
        db.refresh(vol)
    return vol


@router.put("/me", response_model=VolunteerResponse)
def update_volunteer_profile(
    payload: VolunteerProfileUpdate,
    current_user: User = Depends(require_role(UserRole.volunteer)),
    db: Session = Depends(get_db),
):
    vol = db.query(Volunteer).filter(Volunteer.user_id == current_user.id).first()
    if not vol:
        raise HTTPException(status_code=404, detail="Volunteer profile not found")
    for field, value in payload.model_dump(exclude_none=True).items():
        setattr(vol, field, value)
    db.commit()
    db.refresh(vol)
    return vol


@router.put("/location")
def update_location(
    lat: float,
    lng: float,
    current_user: User = Depends(require_role(UserRole.volunteer)),
    db: Session = Depends(get_db),
):
    """Volunteer sends their current GPS location."""
    vol = db.query(Volunteer).filter(Volunteer.user_id == current_user.id).first()
    if not vol:
        vol = Volunteer(user_id=current_user.id, is_available=True, total_deliveries=0)
        db.add(vol)
    vol.current_lat = lat
    vol.current_lng = lng
    db.commit()
    return {"message": "Location updated", "lat": lat, "lng": lng}


@router.get("/tasks", response_model=list)
def get_tasks(
    current_user: User = Depends(require_role(UserRole.volunteer)),
    db: Session = Depends(get_db),
):
    vol = db.query(Volunteer).filter(Volunteer.user_id == current_user.id).first()
    if not vol:
        # Auto-create volunteer profile if missing
        vol = Volunteer(user_id=current_user.id, is_available=True, total_deliveries=0)
        db.add(vol)
        db.commit()
        db.refresh(vol)
        return []  # No assignments yet
    assignments = (
        db.query(PickupAssignment)
        .options(
            joinedload(PickupAssignment.request)
            .joinedload(FoodRequest.donation)
        )
        .filter(PickupAssignment.volunteer_id == vol.id)
        .order_by(PickupAssignment.assigned_at.desc())
        .all()
    )
    result = []
    for a in assignments:
        result.append({
            "id": a.id,
            "status": a.status.value,
            "assigned_at": a.assigned_at.isoformat() if a.assigned_at else None,
            "pickup_at": a.pickup_at.isoformat() if a.pickup_at else None,
            "delivered_at": a.delivered_at.isoformat() if a.delivered_at else None,
            "notes": a.notes,
            "request_id": a.request_id,
            "donation_title": a.request.donation.title if a.request and a.request.donation else None,
            "pickup_address": a.request.donation.pickup_address if a.request and a.request.donation else None,
        })
    return result


@router.post("/assignments", response_model=PickupAssignmentResponse, status_code=201)
def create_assignment(
    payload: PickupAssignmentCreate,
    current_user: User = Depends(require_role(UserRole.admin, UserRole.ngo)),
    db: Session = Depends(get_db),
):
    req = db.query(FoodRequest).options(joinedload(FoodRequest.donation)).filter(FoodRequest.id == payload.request_id).first()
    if not req:
        raise HTTPException(status_code=404, detail="Request not found")
    if req.status != RequestStatus.approved:
        raise HTTPException(status_code=400, detail="Request must be approved before assigning volunteer")

    vol = db.query(Volunteer).filter(Volunteer.id == payload.volunteer_id).first()
    if not vol:
        raise HTTPException(status_code=404, detail="Volunteer not found")
    if not vol.is_available:
        raise HTTPException(status_code=400, detail="Volunteer is not available")

    assignment = PickupAssignment(
        request_id=payload.request_id,
        volunteer_id=payload.volunteer_id,
        status=AssignmentStatus.assigned,
    )
    db.add(assignment)
    req.donation.status = DonationStatus.assigned
    db.commit()
    db.refresh(assignment)

    notify_volunteer_assigned(
        db, vol.user_id, assignment.id, req.donation.pickup_address
    )
    return assignment


@router.put("/assignments/{assignment_id}", response_model=PickupAssignmentResponse)
def update_assignment_status(
    assignment_id: int,
    payload: PickupAssignmentUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    assignment = db.query(PickupAssignment).options(
        joinedload(PickupAssignment.request).joinedload(FoodRequest.donation)
    ).filter(PickupAssignment.id == assignment_id).first()
    if not assignment:
        raise HTTPException(status_code=404, detail="Assignment not found")

    vol = db.query(Volunteer).filter(Volunteer.user_id == current_user.id).first()
    is_own = vol and vol.id == assignment.volunteer_id
    if not is_own and current_user.role != UserRole.admin:
        raise HTTPException(status_code=403, detail="Not authorised")

    assignment.status = payload.status
    if payload.notes:
        assignment.notes = payload.notes

    now = datetime.now(timezone.utc)
    if payload.status == AssignmentStatus.collected:
        assignment.pickup_at = now
        assignment.request.donation.status = DonationStatus.collected
    elif payload.status == AssignmentStatus.delivered:
        assignment.delivered_at = now
        assignment.request.donation.status = DonationStatus.delivered
        # Create delivery record
        dr = DeliveryRecord(
            assignment_id=assignment.id,
            donation_id=assignment.request.donation_id,
            donor_id=assignment.request.donation.donor_id,
            recipient_id=assignment.request.requester_id,
            volunteer_id=assignment.volunteer_id,
            collected_at=assignment.pickup_at,
            delivered_at=now,
            status="delivered",
        )
        db.add(dr)
        notify_delivery_confirmed(
            db, assignment.request.requester_id,
            assignment.request.donation_id,
            assignment.request.donation.title,
        )
        # Increment volunteer deliveries
        if vol:
            vol.total_deliveries = (vol.total_deliveries or 0) + 1

    db.commit()
    db.refresh(assignment)
    return assignment
