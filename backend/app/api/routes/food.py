from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Query
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import or_, and_
from datetime import datetime, timezone
from typing import List, Optional
from app.core.database import get_db
from app.core.dependencies import get_current_user, require_role, get_optional_user
from app.models.user import User, UserRole
from app.models.food import FoodDonation, FoodCategory, DonationStatus
from app.schemas.food import (
    FoodDonationCreate,
    FoodDonationUpdate,
    FoodDonationResponse,
    FoodDonationListResponse,
    FoodCategoryCreate,
    FoodCategoryResponse,
)
from app.services.file_service import save_upload
from app.services.notification_service import notify_new_donation
import math

router = APIRouter(prefix="/food", tags=["Food Donations"])


# ── Categories ──────────────────────────────────────────────────────────────

@router.get("/categories", response_model=List[FoodCategoryResponse])
def list_categories(db: Session = Depends(get_db)):
    return db.query(FoodCategory).filter(FoodCategory.is_active == True).all()


@router.post("/categories", response_model=FoodCategoryResponse, status_code=201)
def create_category(
    payload: FoodCategoryCreate,
    db: Session = Depends(get_db),
    _: User = Depends(require_role(UserRole.admin)),
):
    if db.query(FoodCategory).filter(FoodCategory.name == payload.name).first():
        raise HTTPException(status_code=400, detail="Category already exists")
    cat = FoodCategory(**payload.model_dump())
    db.add(cat)
    db.commit()
    db.refresh(cat)
    return cat


# ── Donations ────────────────────────────────────────────────────────────────

@router.get("/donations", response_model=FoodDonationListResponse)
def list_donations(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    category_id: Optional[int] = None,
    is_vegetarian: Optional[bool] = None,
    status: Optional[str] = None,
    search: Optional[str] = None,
    lat: Optional[float] = None,
    lng: Optional[float] = None,
    radius_km: float = Query(20.0),
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_user),
):
    _expire_donations(db)

    q = db.query(FoodDonation).options(
        joinedload(FoodDonation.category),
        joinedload(FoodDonation.donor).joinedload(User.profile),
    )

    # Public browse: only available unless authenticated donor/admin viewing own
    if not current_user or current_user.role == UserRole.recipient:
        q = q.filter(FoodDonation.status == DonationStatus.available, FoodDonation.is_expired == False)
    elif status:
        q = q.filter(FoodDonation.status == status)

    if category_id:
        q = q.filter(FoodDonation.category_id == category_id)
    if is_vegetarian is not None:
        q = q.filter(FoodDonation.is_vegetarian == is_vegetarian)
    if search:
        q = q.filter(
            or_(
                FoodDonation.title.ilike(f"%{search}%"),
                FoodDonation.description.ilike(f"%{search}%"),
            )
        )

    total = q.count()
    items = q.order_by(FoodDonation.created_at.desc()).offset((page - 1) * page_size).limit(page_size).all()

    # Filter by radius if coords provided
    if lat and lng:
        items = [
            d for d in items
            if d.pickup_lat and d.pickup_lng and
            _haversine(lat, lng, d.pickup_lat, d.pickup_lng) <= radius_km
        ]

    return FoodDonationListResponse(
        items=items,
        total=total,
        page=page,
        page_size=page_size,
        pages=math.ceil(total / page_size),
    )


@router.post("/donations", response_model=FoodDonationResponse, status_code=201)
def create_donation(
    payload: FoodDonationCreate,
    current_user: User = Depends(require_role(UserRole.donor, UserRole.ngo)),
    db: Session = Depends(get_db),
):
    cat = db.query(FoodCategory).filter(FoodCategory.id == payload.category_id).first()
    if not cat:
        raise HTTPException(status_code=404, detail="Category not found")

    donation = FoodDonation(
        donor_id=current_user.id,
        **payload.model_dump(),
    )
    db.add(donation)
    db.commit()
    db.refresh(donation)
    notify_new_donation(db, current_user.id, donation.id, donation.title)
    return donation


@router.get("/donations/my", response_model=FoodDonationListResponse)
def my_donations(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    status: Optional[str] = None,
    current_user: User = Depends(require_role(UserRole.donor, UserRole.ngo, UserRole.admin)),
    db: Session = Depends(get_db),
):
    q = db.query(FoodDonation).filter(FoodDonation.donor_id == current_user.id)
    if status:
        q = q.filter(FoodDonation.status == status)
    total = q.count()
    items = q.order_by(FoodDonation.created_at.desc()).offset((page - 1) * page_size).limit(page_size).all()
    return FoodDonationListResponse(
        items=items,
        total=total,
        page=page,
        page_size=page_size,
        pages=math.ceil(total / page_size),
    )


@router.get("/donations/{donation_id}", response_model=FoodDonationResponse)
def get_donation(
    donation_id: int,
    db: Session = Depends(get_db),
):
    donation = (
        db.query(FoodDonation)
        .options(joinedload(FoodDonation.category), joinedload(FoodDonation.donor).joinedload(User.profile))
        .filter(FoodDonation.id == donation_id)
        .first()
    )
    if not donation:
        raise HTTPException(status_code=404, detail="Donation not found")
    return donation


@router.put("/donations/{donation_id}", response_model=FoodDonationResponse)
def update_donation(
    donation_id: int,
    payload: FoodDonationUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    donation = db.query(FoodDonation).filter(FoodDonation.id == donation_id).first()
    if not donation:
        raise HTTPException(status_code=404, detail="Donation not found")
    if donation.donor_id != current_user.id and current_user.role != UserRole.admin:
        raise HTTPException(status_code=403, detail="Not authorised to edit this donation")
    if donation.status not in (DonationStatus.available,):
        raise HTTPException(status_code=400, detail="Cannot edit donation in current status")

    for field, value in payload.model_dump(exclude_none=True).items():
        setattr(donation, field, value)
    db.commit()
    db.refresh(donation)
    return donation


@router.delete("/donations/{donation_id}", status_code=204)
def cancel_donation(
    donation_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    donation = db.query(FoodDonation).filter(FoodDonation.id == donation_id).first()
    if not donation:
        raise HTTPException(status_code=404, detail="Donation not found")
    if donation.donor_id != current_user.id and current_user.role != UserRole.admin:
        raise HTTPException(status_code=403, detail="Not authorised")
    if donation.status not in (DonationStatus.available, DonationStatus.requested):
        raise HTTPException(status_code=400, detail="Cannot cancel donation in current status")
    donation.status = DonationStatus.cancelled
    db.commit()


@router.post("/donations/{donation_id}/image")
async def upload_donation_image(
    donation_id: int,
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    donation = db.query(FoodDonation).filter(FoodDonation.id == donation_id).first()
    if not donation:
        raise HTTPException(status_code=404, detail="Donation not found")
    if donation.donor_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorised")
    url = await save_upload(file, subfolder="donations")
    donation.food_image_url = url
    db.commit()
    return {"image_url": url}


# ── Helpers ───────────────────────────────────────────────────────────────────

def _expire_donations(db: Session):
    now = datetime.now(timezone.utc)
    expired = (
        db.query(FoodDonation)
        .filter(
            FoodDonation.collection_deadline < now,
            FoodDonation.is_expired == False,
            FoodDonation.status.in_([DonationStatus.available, DonationStatus.requested]),
        )
        .all()
    )
    for d in expired:
        d.is_expired = True
        d.status = DonationStatus.expired
    if expired:
        db.commit()


def _haversine(lat1, lon1, lat2, lon2):
    R = 6371.0
    phi1, phi2 = math.radians(lat1), math.radians(lat2)
    dphi = math.radians(lat2 - lat1)
    dl = math.radians(lon2 - lon1)
    a = math.sin(dphi / 2) ** 2 + math.cos(phi1) * math.cos(phi2) * math.sin(dl / 2) ** 2
    return R * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
