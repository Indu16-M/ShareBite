from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session, joinedload
from datetime import datetime, timezone
from typing import Optional
import math
from app.core.database import get_db
from app.core.dependencies import get_current_user, require_role
from app.models.user import User, UserRole
from app.models.food import FoodDonation, DonationStatus
from app.models.request import FoodRequest, RequestStatus
from app.schemas.request import FoodRequestCreate, FoodRequestUpdate, FoodRequestResponse, FoodRequestListResponse
from app.services.notification_service import (
    notify_new_request,
    notify_request_approved,
    notify_request_rejected,
)

router = APIRouter(prefix="/requests", tags=["Food Requests"])


@router.post("/", response_model=FoodRequestResponse, status_code=201)
def create_request(
    payload: FoodRequestCreate,
    current_user: User = Depends(require_role(UserRole.recipient, UserRole.ngo)),
    db: Session = Depends(get_db),
):
    donation = db.query(FoodDonation).filter(FoodDonation.id == payload.donation_id).first()
    if not donation:
        raise HTTPException(status_code=404, detail="Donation not found")
    if donation.status != DonationStatus.available:
        raise HTTPException(status_code=400, detail="Donation is not available for requests")
    if donation.is_expired:
        raise HTTPException(status_code=400, detail="Donation has expired")

    # Prevent duplicate pending requests
    existing = (
        db.query(FoodRequest)
        .filter(
            FoodRequest.donation_id == payload.donation_id,
            FoodRequest.requester_id == current_user.id,
            FoodRequest.status == RequestStatus.pending,
        )
        .first()
    )
    if existing:
        raise HTTPException(status_code=400, detail="You already have a pending request for this donation")

    if payload.quantity_requested > donation.quantity:
        raise HTTPException(
            status_code=400,
            detail=f"Requested quantity ({payload.quantity_requested}) exceeds available ({donation.quantity})",
        )

    req = FoodRequest(
        donation_id=payload.donation_id,
        requester_id=current_user.id,
        org_id=payload.org_id,
        notes=payload.notes,
        quantity_requested=payload.quantity_requested,
        status=RequestStatus.pending,
        requested_at=datetime.now(timezone.utc),
    )
    db.add(req)
    donation.status = DonationStatus.requested
    db.commit()
    db.refresh(req)

    # Notify donor
    requester_name = current_user.profile.full_name if current_user.profile else current_user.email
    notify_new_request(db, donation.donor_id, donation.id, requester_name)

    return req


@router.get("/my", response_model=FoodRequestListResponse)
def my_requests(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    status: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    q = db.query(FoodRequest).options(
        joinedload(FoodRequest.donation),
    ).filter(FoodRequest.requester_id == current_user.id)
    if status:
        q = q.filter(FoodRequest.status == status)
    total = q.count()
    items = q.order_by(FoodRequest.created_at.desc()).offset((page - 1) * page_size).limit(page_size).all()
    return FoodRequestListResponse(
        items=items, total=total, page=page, page_size=page_size,
        pages=math.ceil(total / page_size),
    )


@router.get("/incoming", response_model=FoodRequestListResponse)
def incoming_requests(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    status: Optional[str] = None,
    current_user: User = Depends(require_role(UserRole.donor, UserRole.ngo, UserRole.admin)),
    db: Session = Depends(get_db),
):
    q = db.query(FoodRequest).join(FoodDonation).filter(
        FoodDonation.donor_id == current_user.id
    )
    if status:
        q = q.filter(FoodRequest.status == status)
    total = q.count()
    items = q.order_by(FoodRequest.created_at.desc()).offset((page - 1) * page_size).limit(page_size).all()
    return FoodRequestListResponse(
        items=items, total=total, page=page, page_size=page_size,
        pages=math.ceil(total / page_size),
    )


@router.get("/{request_id}", response_model=FoodRequestResponse)
def get_request(
    request_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    req = db.query(FoodRequest).options(
        joinedload(FoodRequest.donation),
        joinedload(FoodRequest.requester).joinedload(User.profile),
    ).filter(FoodRequest.id == request_id).first()
    if not req:
        raise HTTPException(status_code=404, detail="Request not found")
    # Must be requester, donation donor, or admin
    if req.requester_id != current_user.id and req.donation.donor_id != current_user.id and current_user.role != UserRole.admin:
        raise HTTPException(status_code=403, detail="Access denied")
    return req


@router.put("/{request_id}/approve", response_model=FoodRequestResponse)
def approve_request(
    request_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    req = db.query(FoodRequest).options(joinedload(FoodRequest.donation)).filter(FoodRequest.id == request_id).first()
    if not req:
        raise HTTPException(status_code=404, detail="Request not found")
    if req.donation.donor_id != current_user.id and current_user.role != UserRole.admin:
        raise HTTPException(status_code=403, detail="Not authorised to approve this request")
    if req.status != RequestStatus.pending:
        raise HTTPException(status_code=400, detail="Request is not in pending state")

    req.status = RequestStatus.approved
    req.approved_at = datetime.now(timezone.utc)
    req.donation.status = DonationStatus.approved
    db.commit()
    db.refresh(req)

    notify_request_approved(db, req.requester_id, req.id, req.donation.title)
    return req


@router.put("/{request_id}/reject", response_model=FoodRequestResponse)
def reject_request(
    request_id: int,
    rejection_reason: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    req = db.query(FoodRequest).options(joinedload(FoodRequest.donation)).filter(FoodRequest.id == request_id).first()
    if not req:
        raise HTTPException(status_code=404, detail="Request not found")
    if req.donation.donor_id != current_user.id and current_user.role != UserRole.admin:
        raise HTTPException(status_code=403, detail="Not authorised")
    if req.status != RequestStatus.pending:
        raise HTTPException(status_code=400, detail="Request is not in pending state")

    req.status = RequestStatus.rejected
    req.rejected_at = datetime.now(timezone.utc)
    req.rejection_reason = rejection_reason
    req.donation.status = DonationStatus.available  # Reopen donation
    db.commit()
    db.refresh(req)

    notify_request_rejected(db, req.requester_id, req.id, req.donation.title, rejection_reason or "")
    return req


@router.put("/{request_id}/cancel")
def cancel_request(
    request_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    req = db.query(FoodRequest).options(joinedload(FoodRequest.donation)).filter(FoodRequest.id == request_id).first()
    if not req:
        raise HTTPException(status_code=404, detail="Request not found")
    if req.requester_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorised")
    if req.status not in (RequestStatus.pending,):
        raise HTTPException(status_code=400, detail="Cannot cancel request in current status")
    req.status = RequestStatus.cancelled
    req.donation.status = DonationStatus.available
    db.commit()
    return {"message": "Request cancelled"}
