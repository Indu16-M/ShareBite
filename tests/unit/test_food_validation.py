"""
Unit tests for food donation validation logic.
"""
import pytest
from datetime import datetime, timezone, timedelta


def validate_collection_deadline(deadline: datetime) -> bool:
    """Returns True if deadline is in the future."""
    now = datetime.now(timezone.utc)
    if deadline.tzinfo is None:
        deadline = deadline.replace(tzinfo=timezone.utc)
    return deadline > now


def validate_quantity(quantity: int) -> bool:
    return isinstance(quantity, int) and quantity > 0


def validate_food_title(title: str) -> bool:
    return isinstance(title, str) and len(title.strip()) >= 3


def is_donation_safe_to_recommend(deadline: datetime, is_expired: bool) -> bool:
    if is_expired:
        return False
    return validate_collection_deadline(deadline)


class TestDeadlineValidation:
    def test_future_deadline_is_valid(self):
        future = datetime.now(timezone.utc) + timedelta(hours=12)
        assert validate_collection_deadline(future) is True

    def test_past_deadline_is_invalid(self):
        past = datetime.now(timezone.utc) - timedelta(hours=1)
        assert validate_collection_deadline(past) is False

    def test_naive_datetime_treated_as_utc(self):
        future = datetime.utcnow() + timedelta(hours=1)
        assert validate_collection_deadline(future) is True


class TestQuantityValidation:
    def test_positive_quantity_is_valid(self):
        assert validate_quantity(5) is True
        assert validate_quantity(1) is True
        assert validate_quantity(1000) is True

    def test_zero_is_invalid(self):
        assert validate_quantity(0) is False

    def test_negative_is_invalid(self):
        assert validate_quantity(-5) is False

    def test_non_integer_is_invalid(self):
        assert validate_quantity(2.5) is False  # type: ignore


class TestTitleValidation:
    def test_valid_title(self):
        assert validate_food_title("Rice and Dal") is True

    def test_too_short_title(self):
        assert validate_food_title("ab") is False

    def test_empty_title(self):
        assert validate_food_title("") is False

    def test_whitespace_only(self):
        assert validate_food_title("   ") is False


class TestDonationSafety:
    def test_valid_donation_is_safe(self):
        deadline = datetime.now(timezone.utc) + timedelta(hours=6)
        assert is_donation_safe_to_recommend(deadline, False) is True

    def test_expired_flag_makes_unsafe(self):
        deadline = datetime.now(timezone.utc) + timedelta(hours=6)
        assert is_donation_safe_to_recommend(deadline, True) is False

    def test_past_deadline_is_unsafe(self):
        deadline = datetime.now(timezone.utc) - timedelta(hours=1)
        assert is_donation_safe_to_recommend(deadline, False) is False

    def test_expired_and_past_deadline_is_unsafe(self):
        deadline = datetime.now(timezone.utc) - timedelta(hours=5)
        assert is_donation_safe_to_recommend(deadline, True) is False
