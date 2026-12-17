"""
Unit tests for the ShareBite AI recommendation engine.
Run: pytest tests/unit/test_ai_matching.py -v
"""
import pytest
from datetime import datetime, timezone, timedelta
import sys, os

sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..', 'backend'))

from app.ai.recommendation_engine import (
    DonationData,
    RecipientData,
    score_donation_for_recipient,
    rank_donations_for_recipient,
    haversine_distance as _haversine_distance,
    _location_score,
    _category_score,
    _quantity_score,
    _deadline_score,
)


def _donation(
    id: int = 1,
    category_id: int = 1,
    is_vegetarian: bool = True,
    quantity: int = 10,
    pickup_lat: float = 28.6139,
    pickup_lng: float = 77.2090,
    hours_until_deadline: float = 24.0,
    status: str = "available",
    is_expired: bool = False,
) -> DonationData:
    deadline = datetime.now(timezone.utc) + timedelta(hours=hours_until_deadline)
    return DonationData(
        id=id,
        category_id=category_id,
        is_vegetarian=is_vegetarian,
        quantity=quantity,
        pickup_lat=pickup_lat,
        pickup_lng=pickup_lng,
        collection_deadline=deadline,
        status=status,
        is_expired=is_expired,
    )


def _recipient(
    id: int = 1,
    preferred_category_ids: list = None,
    is_vegetarian: bool = None,
    max_distance_km: float = 20.0,
    latitude: float = 28.6139,
    longitude: float = 77.2090,
    typical_quantity_needed: int = 5,
) -> RecipientData:
    return RecipientData(
        id=id,
        preferred_category_ids=preferred_category_ids or [],
        is_vegetarian=is_vegetarian,
        max_distance_km=max_distance_km,
        latitude=latitude,
        longitude=longitude,
        typical_quantity_needed=typical_quantity_needed,
    )


class TestHaversineDistance:
    def test_same_point_is_zero(self):
        assert _haversine_distance(28.6, 77.2, 28.6, 77.2) == pytest.approx(0.0, abs=0.01)

    def test_delhi_to_mumbai_approx_1150_km(self):
        dist = _haversine_distance(28.6139, 77.2090, 19.0760, 72.8777)
        assert 1100 < dist < 1200, f"Expected ~1150 km, got {dist:.1f}"

    def test_symmetry(self):
        d1 = _haversine_distance(28.0, 77.0, 19.0, 72.0)
        d2 = _haversine_distance(19.0, 72.0, 28.0, 77.0)
        assert d1 == pytest.approx(d2, rel=1e-9)


class TestLocationScore:
    def test_very_close_donation_scores_1(self):
        d = _donation(pickup_lat=28.6140, pickup_lng=77.2091)  # ~0.01 km away
        r = _recipient(latitude=28.6139, longitude=77.2090)
        score, note = _location_score(d, r)
        assert score == pytest.approx(1.0, abs=0.05)
        assert 'close' in note.lower() or 'km' in note.lower()

    def test_far_donation_scores_low(self):
        d = _donation(pickup_lat=19.0760, pickup_lng=72.8777)  # Mumbai
        r = _recipient(latitude=28.6139, longitude=77.2090, max_distance_km=20.0)  # Delhi
        score, _ = _location_score(d, r)
        assert score < 0.3

    def test_missing_coordinates_gives_neutral(self):
        d = _donation(pickup_lat=None, pickup_lng=None)
        r = _recipient()
        score, note = _location_score(d, r)
        assert score == pytest.approx(0.5)
        assert 'unavailable' in note.lower()


class TestCategoryScore:
    def test_matching_category_scores_high(self):
        d = _donation(category_id=1, is_vegetarian=True)
        r = _recipient(preferred_category_ids=[1], is_vegetarian=True)
        score, _ = _category_score(d, r)
        assert score >= 0.9

    def test_mismatched_vegetarian_scores_low(self):
        d = _donation(is_vegetarian=False)
        r = _recipient(preferred_category_ids=[], is_vegetarian=True)
        score, _ = _category_score(d, r)
        assert score < 0.5

    def test_no_preference_gives_neutral(self):
        d = _donation()
        r = _recipient(preferred_category_ids=[], is_vegetarian=None)
        score, _ = _category_score(d, r)
        assert 0.3 <= score <= 0.8


class TestQuantityScore:
    def test_exact_match_scores_1(self):
        d = _donation(quantity=10)
        r = _recipient(typical_quantity_needed=10)
        score, note = _quantity_score(d, r)
        assert score == pytest.approx(1.0, abs=0.05)

    def test_insufficient_quantity_scores_proportionally(self):
        d = _donation(quantity=3)
        r = _recipient(typical_quantity_needed=10)
        score, _ = _quantity_score(d, r)
        assert score == pytest.approx(0.3, abs=0.05)

    def test_large_surplus_still_high(self):
        d = _donation(quantity=100)
        r = _recipient(typical_quantity_needed=5)
        score, _ = _quantity_score(d, r)
        assert score >= 0.5


class TestDeadlineScore:
    def test_24h_scores_1(self):
        d = _donation(hours_until_deadline=24)
        score, _ = _deadline_score(d)
        assert score == pytest.approx(1.0)

    def test_12h_scores_0_75(self):
        d = _donation(hours_until_deadline=12)
        score, _ = _deadline_score(d)
        assert 0.6 <= score <= 0.9

    def test_expired_scores_0(self):
        d = _donation(hours_until_deadline=-1)
        score, note = _deadline_score(d)
        assert score == 0.0
        assert 'passed' in note.lower()

    def test_urgent_less_than_6h(self):
        d = _donation(hours_until_deadline=4)
        score, note = _deadline_score(d)
        assert score < 0.5
        assert 'urgent' in note.lower() or 'soon' in note.lower()


class TestOverallScore:
    def test_expired_donation_returns_zero(self):
        d = _donation(is_expired=True)
        r = _recipient()
        result = score_donation_for_recipient(d, r)
        assert result.total_score == 0.0

    def test_unavailable_status_returns_zero(self):
        d = _donation(status='cancelled')
        r = _recipient()
        result = score_donation_for_recipient(d, r)
        assert result.total_score == 0.0

    def test_perfect_match_scores_high(self):
        d = _donation(
            category_id=1, is_vegetarian=True,
            quantity=10, hours_until_deadline=48,
            pickup_lat=28.6139, pickup_lng=77.2090,
        )
        r = _recipient(
            preferred_category_ids=[1], is_vegetarian=True,
            typical_quantity_needed=10,
            latitude=28.6140, longitude=77.2091,
        )
        result = score_donation_for_recipient(d, r)
        assert result.total_score >= 0.7

    def test_weights_sum_produces_valid_score(self):
        d = _donation()
        r = _recipient()
        result = score_donation_for_recipient(d, r)
        assert 0.0 <= result.total_score <= 1.0

    def test_explanation_is_non_empty(self):
        d = _donation()
        r = _recipient()
        result = score_donation_for_recipient(d, r)
        assert len(result.explanation) > 10


class TestRanking:
    def test_ranks_by_score_descending(self):
        # Close donation
        d1 = _donation(id=1, pickup_lat=28.6140, pickup_lng=77.2091, hours_until_deadline=48, quantity=10)
        # Far donation
        d2 = _donation(id=2, pickup_lat=19.07, pickup_lng=72.87, hours_until_deadline=48, quantity=10)
        r = _recipient()
        results = rank_donations_for_recipient([d1, d2], r)
        if len(results) >= 2:
            assert results[0].total_score >= results[1].total_score

    def test_top_n_respected(self):
        donations = [_donation(id=i) for i in range(1, 15)]
        r = _recipient()
        results = rank_donations_for_recipient(donations, r, top_n=5)
        assert len(results) <= 5

    def test_expired_donations_excluded(self):
        expired = _donation(id=1, is_expired=True)
        fresh = _donation(id=2, is_expired=False)
        r = _recipient()
        results = rank_donations_for_recipient([expired, fresh], r)
        result_ids = [res.donation_id for res in results]
        assert 1 not in result_ids or all(res.total_score == 0 for res in results if res.donation_id == 1)
