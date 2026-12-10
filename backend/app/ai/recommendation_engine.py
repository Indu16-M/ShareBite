"""
ShareBite AI Recommendation Engine
-----------------------------------
Rule-based weighted scoring system for matching food donations with recipients.

Weights:
  - Location suitability:        30%
  - Food category compatibility: 25%
  - Quantity suitability:        20%
  - Collection deadline:         15%
  - Recipient requirements:      10%

This is a transparent, explainable rule-based engine.
No ML model is used or claimed unless explicitly noted.
"""

import math
from datetime import datetime, timezone
from typing import List, Optional, Dict, Any
from dataclasses import dataclass


@dataclass
class DonationData:
    id: int
    category_id: int
    is_vegetarian: bool
    quantity: int
    pickup_lat: Optional[float]
    pickup_lng: Optional[float]
    collection_deadline: datetime
    status: str
    is_expired: bool


@dataclass
class RecipientData:
    id: int
    preferred_category_ids: List[int]
    is_vegetarian: Optional[bool]
    max_distance_km: float
    latitude: Optional[float]
    longitude: Optional[float]
    typical_quantity_needed: int


@dataclass
class RecommendationScore:
    donation_id: int
    recipient_id: int
    total_score: float
    location_score: float
    category_score: float
    quantity_score: float
    deadline_score: float
    requirement_score: float
    explanation: str


def haversine_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Calculate distance in kilometres between two lat/lon coordinates."""
    R = 6371.0
    phi1, phi2 = math.radians(lat1), math.radians(lat2)
    dphi = math.radians(lat2 - lat1)
    dlambda = math.radians(lon2 - lon1)
    a = math.sin(dphi / 2) ** 2 + math.cos(phi1) * math.cos(phi2) * math.sin(dlambda / 2) ** 2
    return R * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))


def _location_score(donation: DonationData, recipient: RecipientData) -> tuple[float, str]:
    """Score 0–1 based on distance. Max radius is recipient's preferred range."""
    if not all([donation.pickup_lat, donation.pickup_lng,
                recipient.latitude, recipient.longitude]):
        # No coordinates – neutral score with note
        return 0.5, "Location data unavailable – neutral score applied"

    dist_km = haversine_distance(
        recipient.latitude, recipient.longitude,
        donation.pickup_lat, donation.pickup_lng,
    )
    max_km = recipient.max_distance_km or 20.0

    if dist_km <= 2:
        score = 1.0
        note = f"Very close ({dist_km:.1f} km away)"
    elif dist_km <= max_km * 0.5:
        score = 0.8
        note = f"{dist_km:.1f} km away – well within range"
    elif dist_km <= max_km:
        score = 0.5 - 0.3 * ((dist_km - max_km * 0.5) / (max_km * 0.5))
        note = f"{dist_km:.1f} km away – within range"
    else:
        score = max(0.0, 0.2 - 0.1 * ((dist_km - max_km) / max_km))
        note = f"{dist_km:.1f} km away – outside preferred range"

    return round(score, 4), note


def _category_score(donation: DonationData, recipient: RecipientData) -> tuple[float, str]:
    """Score 0–1 based on food category match and vegetarian preference."""
    score = 0.0
    notes = []

    if recipient.preferred_category_ids and donation.category_id in recipient.preferred_category_ids:
        score += 0.7
        notes.append("matches your preferred food category")
    elif not recipient.preferred_category_ids:
        score += 0.5
        notes.append("no category preference set – neutral match")
    else:
        score += 0.2
        notes.append("category differs from your preference")

    if recipient.is_vegetarian is True and donation.is_vegetarian:
        score += 0.3
        notes.append("vegetarian as preferred")
    elif recipient.is_vegetarian is True and not donation.is_vegetarian:
        score = max(0.0, score - 0.4)
        notes.append("non-vegetarian – does not match your preference")
    elif recipient.is_vegetarian is False and not donation.is_vegetarian:
        score += 0.3
        notes.append("non-vegetarian as preferred")
    else:
        score += 0.15
        notes.append("vegetarian/non-veg preference not specified")

    return round(min(score, 1.0), 4), "; ".join(notes)


def _quantity_score(donation: DonationData, recipient: RecipientData) -> tuple[float, str]:
    """Score 0–1 based on how well quantity meets recipient need."""
    needed = recipient.typical_quantity_needed or 1
    available = donation.quantity

    if available >= needed:
        ratio = min(available / needed, 3.0)
        # Peak at 1.0 when available == needed; slightly lower for massive surplus
        score = 1.0 - 0.1 * (ratio - 1) / 2
        note = f"Quantity available ({available}) meets your need ({needed})"
    else:
        score = available / needed
        note = f"Available quantity ({available}) is less than your need ({needed})"

    return round(min(max(score, 0.0), 1.0), 4), note


def _deadline_score(donation: DonationData) -> tuple[float, str]:
    """Score 0–1 based on how much time is left before the collection deadline."""
    now = datetime.now(timezone.utc)
    deadline = donation.collection_deadline
    if deadline.tzinfo is None:
        deadline = deadline.replace(tzinfo=timezone.utc)

    if deadline <= now:
        return 0.0, "Collection deadline has already passed – not recommended"

    hours_left = (deadline - now).total_seconds() / 3600

    if hours_left >= 24:
        score = 1.0
        note = f"Plenty of time for collection ({hours_left:.0f} hours)"
    elif hours_left >= 12:
        score = 0.75
        note = f"About {hours_left:.0f} hours remaining for collection"
    elif hours_left >= 6:
        score = 0.5
        note = f"Collect soon – only {hours_left:.0f} hours remaining"
    elif hours_left >= 2:
        score = 0.25
        note = f"Urgent – only {hours_left:.1f} hours left"
    else:
        score = 0.1
        note = f"Very urgent – less than 2 hours left for collection"

    return round(score, 4), note


def _requirement_score(donation: DonationData, recipient: RecipientData) -> tuple[float, str]:
    """
    Placeholder for future recipient requirement matching
    (dietary restrictions, allergens, etc.).
    Currently returns neutral 0.5.
    """
    return 0.5, "Requirement matching uses default neutral score"


def score_donation_for_recipient(
    donation: DonationData,
    recipient: RecipientData,
) -> RecommendationScore:
    """Compute a weighted recommendation score for one donation–recipient pair."""

    if donation.is_expired or donation.status not in ("available", "requested"):
        return RecommendationScore(
            donation_id=donation.id,
            recipient_id=recipient.id,
            total_score=0.0,
            location_score=0.0,
            category_score=0.0,
            quantity_score=0.0,
            deadline_score=0.0,
            requirement_score=0.0,
            explanation="This donation is expired or no longer available.",
        )

    loc_s, loc_note = _location_score(donation, recipient)
    cat_s, cat_note = _category_score(donation, recipient)
    qty_s, qty_note = _quantity_score(donation, recipient)
    ddl_s, ddl_note = _deadline_score(donation)
    req_s, req_note = _requirement_score(donation, recipient)

    # If deadline has passed – hard zero
    if ddl_s == 0.0:
        return RecommendationScore(
            donation_id=donation.id,
            recipient_id=recipient.id,
            total_score=0.0,
            location_score=0.0,
            category_score=0.0,
            quantity_score=0.0,
            deadline_score=0.0,
            requirement_score=0.0,
            explanation="Collection deadline has passed. This donation is no longer recommended.",
        )

    # Weighted sum
    total = (
        loc_s * 0.30
        + cat_s * 0.25
        + qty_s * 0.20
        + ddl_s * 0.15
        + req_s * 0.10
    )

    # Build explanation string
    parts = [
        loc_note,
        cat_note,
        qty_note,
        ddl_note,
    ]
    explanation = ". ".join(p.capitalize() for p in parts if p) + "."

    return RecommendationScore(
        donation_id=donation.id,
        recipient_id=recipient.id,
        total_score=round(total, 4),
        location_score=loc_s,
        category_score=cat_s,
        quantity_score=qty_s,
        deadline_score=ddl_s,
        requirement_score=req_s,
        explanation=explanation,
    )


def rank_donations_for_recipient(
    donations: List[DonationData],
    recipient: RecipientData,
    top_n: int = 10,
) -> List[RecommendationScore]:
    """Return up to top_n recommendations sorted by score descending."""
    scores = [score_donation_for_recipient(d, recipient) for d in donations]
    scores = [s for s in scores if s.total_score > 0]
    scores.sort(key=lambda x: x.total_score, reverse=True)
    return scores[:top_n]
