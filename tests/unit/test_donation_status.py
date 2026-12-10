"""
Unit tests for donation status transition rules.
"""
import pytest

VALID_TRANSITIONS = {
    'available': ['requested', 'cancelled', 'expired'],
    'requested': ['approved', 'rejected', 'available', 'cancelled'],
    'approved': ['assigned', 'rejected'],
    'assigned': ['pickup_in_progress', 'cancelled'],
    'pickup_in_progress': ['collected', 'cancelled'],
    'collected': ['delivered'],
    'delivered': ['completed'],
    'completed': [],
    'expired': [],
    'cancelled': [],
    'rejected': [],
}


def can_transition(from_status: str, to_status: str) -> bool:
    allowed = VALID_TRANSITIONS.get(from_status, [])
    return to_status in allowed


class TestStatusTransitions:
    def test_available_can_be_requested(self):
        assert can_transition('available', 'requested') is True

    def test_available_can_be_cancelled(self):
        assert can_transition('available', 'cancelled') is True

    def test_available_cannot_skip_to_delivered(self):
        assert can_transition('available', 'delivered') is False

    def test_requested_can_be_approved(self):
        assert can_transition('requested', 'approved') is True

    def test_requested_can_be_rejected(self):
        assert can_transition('requested', 'rejected') is True

    def test_approved_can_be_assigned(self):
        assert can_transition('approved', 'assigned') is True

    def test_assigned_can_start_pickup(self):
        assert can_transition('assigned', 'pickup_in_progress') is True

    def test_pickup_can_be_collected(self):
        assert can_transition('pickup_in_progress', 'collected') is True

    def test_collected_can_be_delivered(self):
        assert can_transition('collected', 'delivered') is True

    def test_delivered_becomes_completed(self):
        assert can_transition('delivered', 'completed') is True

    def test_completed_has_no_transitions(self):
        assert can_transition('completed', 'available') is False
        assert can_transition('completed', 'cancelled') is False

    def test_expired_has_no_transitions(self):
        assert can_transition('expired', 'available') is False

    def test_cancelled_has_no_transitions(self):
        assert can_transition('cancelled', 'available') is False

    def test_invalid_from_status_returns_false(self):
        assert can_transition('nonexistent', 'available') is False
