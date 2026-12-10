from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import Optional, List
from app.core.database import get_db
from app.core.dependencies import require_role
from app.models.user import User, UserRole, UserProfile
from app.models.food import FoodDonation, DonationStatus
from app.models.ai_recommendation import AIRecommendation
from app.ai.recommendation_engine import (
    DonationData,
    RecipientData,
    rank_donations_for_recipient,
)

router = APIRouter(prefix="/recommendations", tags=["AI Recommendations"])


@router.get("/", response_model=dict)
def get_recommendations(
    top_n: int = Query(10, ge=1, le=50),
    category_id: Optional[int] = None,
    is_vegetarian: Optional[bool] = None,
    current_user: User = Depends(require_role(UserRole.recipient, UserRole.ngo)),
    db: Session = Depends(get_db),
):
    # Build recipient profile from user data
    profile: Optional[UserProfile] = current_user.profile
    lat = profile.latitude if profile else None
    lng = profile.longitude if profile else None

    recipient = RecipientData(
        id=current_user.id,
        preferred_category_ids=[category_id] if category_id else [],
        is_vegetarian=is_vegetarian,
        max_distance_km=20.0,
        latitude=lat,
        longitude=lng,
        typical_quantity_needed=5,
    )

    # Fetch available donations
    q = db.query(FoodDonation).filter(
        FoodDonation.status == DonationStatus.available,
        FoodDonation.is_expired == False,
    )
    if category_id:
        q = q.filter(FoodDonation.category_id == category_id)
    if is_vegetarian is not None:
        q = q.filter(FoodDonation.is_vegetarian == is_vegetarian)

    donations_db = q.limit(200).all()
    donations = [
        DonationData(
            id=d.id,
            category_id=d.category_id,
            is_vegetarian=d.is_vegetarian,
            quantity=d.quantity,
            pickup_lat=d.pickup_lat,
            pickup_lng=d.pickup_lng,
            collection_deadline=d.collection_deadline,
            status=d.status.value,
            is_expired=d.is_expired,
        )
        for d in donations_db
    ]

    scores = rank_donations_for_recipient(donations, recipient, top_n=top_n)

    # Persist recommendations
    recs = []
    for s in scores:
        ai_rec = AIRecommendation(
            donation_id=s.donation_id,
            recipient_id=current_user.id,
            score=s.total_score,
            location_score=s.location_score,
            category_score=s.category_score,
            quantity_score=s.quantity_score,
            deadline_score=s.deadline_score,
            requirement_score=s.requirement_score,
            explanation=s.explanation,
        )
        db.merge(ai_rec)

        donation_obj = next((d for d in donations_db if d.id == s.donation_id), None)
        if donation_obj:
            recs.append({
                "donation_id": s.donation_id,
                "score": round(s.total_score * 100, 1),
                "location_score": round(s.location_score * 100, 1),
                "category_score": round(s.category_score * 100, 1),
                "quantity_score": round(s.quantity_score * 100, 1),
                "deadline_score": round(s.deadline_score * 100, 1),
                "requirement_score": round(s.requirement_score * 100, 1),
                "explanation": s.explanation,
                "donation": {
                    "id": donation_obj.id,
                    "title": donation_obj.title if hasattr(donation_obj, "title") else "",
                },
            })

    try:
        db.commit()
    except Exception:
        db.rollback()

    # Re-fetch donation details for response
    donation_ids = [s.donation_id for s in scores]
    donations_full = {d.id: d for d in db.query(FoodDonation).filter(FoodDonation.id.in_(donation_ids)).all()}

    final_recs = []
    for s in scores:
        d = donations_full.get(s.donation_id)
        if d:
            final_recs.append({
                "donation_id": s.donation_id,
                "score": round(s.total_score * 100, 1),
                "location_score": round(s.location_score * 100, 1),
                "category_score": round(s.category_score * 100, 1),
                "quantity_score": round(s.quantity_score * 100, 1),
                "deadline_score": round(s.deadline_score * 100, 1),
                "requirement_score": round(s.requirement_score * 100, 1),
                "explanation": s.explanation,
                "donation": {
                    "id": d.id,
                    "title": d.title,
                    "description": d.description,
                    "quantity": d.quantity,
                    "quantity_unit": d.quantity_unit,
                    "is_vegetarian": d.is_vegetarian,
                    "food_image_url": d.food_image_url,
                    "pickup_address": d.pickup_address,
                    "collection_deadline": d.collection_deadline.isoformat(),
                    "status": d.status.value,
                },
            })

    return {
        "recommendations": final_recs,
        "total": len(final_recs),
        "model_type": "rule_based",
        "model_note": (
            "Recommendations are generated by a transparent weighted rule-based engine. "
            "No ML model is claimed. Weights: Location 30%, Category 25%, "
            "Quantity 20%, Deadline 15%, Requirements 10%."
        ),
    }
