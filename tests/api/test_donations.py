"""
API tests for Food Donation endpoints.
"""
import pytest
import httpx
from faker import Faker
from datetime import datetime, timezone, timedelta

BASE_URL = "http://localhost:8000/api/v1"
fake = Faker()


@pytest.fixture(scope="module")
def client():
    with httpx.Client(base_url=BASE_URL, timeout=15) as c:
        yield c


@pytest.fixture(scope="module")
def donor_auth(client):
    email = fake.email()
    r = client.post("/auth/register", json={
        "email": email, "password": "Test@12345",
        "role": "donor", "full_name": "API Donor",
    })
    return r.json()["access_token"]


@pytest.fixture(scope="module")
def recipient_auth(client):
    email = fake.email()
    r = client.post("/auth/register", json={
        "email": email, "password": "Test@12345",
        "role": "recipient", "full_name": "API Recipient",
    })
    return r.json()["access_token"]


def _future(hours=48):
    return (datetime.now(timezone.utc) + timedelta(hours=hours)).isoformat()


def _past(hours=1):
    return (datetime.now(timezone.utc) - timedelta(hours=hours)).isoformat()


class TestCategories:
    def test_categories_list_is_accessible(self, client):
        r = client.get("/food/categories")
        assert r.status_code == 200
        assert isinstance(r.json(), list)

    def test_categories_have_required_fields(self, client):
        r = client.get("/food/categories")
        cats = r.json()
        if cats:
            cat = cats[0]
            assert "id" in cat
            assert "name" in cat
            assert "icon" in cat


class TestDonationCreation:
    def test_donor_can_create_donation(self, client, donor_auth):
        r = client.post("/food/donations", json={
            "category_id": 1,
            "title": "Test Rice and Dal",
            "description": "Fresh cooked meal",
            "quantity": 20,
            "quantity_unit": "servings",
            "is_vegetarian": True,
            "prepared_at": _future(-2),
            "collection_deadline": _future(24),
            "pickup_address": "123 Test Street, Delhi",
            "pickup_lat": 28.6139,
            "pickup_lng": 77.2090,
        }, headers={"Authorization": f"Bearer {donor_auth}"})
        assert r.status_code == 201
        data = r.json()
        assert data["title"] == "Test Rice and Dal"
        assert data["status"] == "available"
        assert data["quantity"] == 20

    def test_recipient_cannot_create_donation(self, client, recipient_auth):
        r = client.post("/food/donations", json={
            "category_id": 1,
            "title": "Should Fail",
            "quantity": 5,
            "quantity_unit": "servings",
            "is_vegetarian": True,
            "prepared_at": _future(-1),
            "collection_deadline": _future(10),
            "pickup_address": "Test",
        }, headers={"Authorization": f"Bearer {recipient_auth}"})
        assert r.status_code == 403

    def test_unauthenticated_cannot_create_donation(self, client):
        r = client.post("/food/donations", json={
            "category_id": 1, "title": "No auth", "quantity": 5,
            "quantity_unit": "servings", "is_vegetarian": True,
            "prepared_at": _future(-1), "collection_deadline": _future(5),
            "pickup_address": "Test",
        })
        assert r.status_code == 403

    def test_past_deadline_rejected(self, client, donor_auth):
        r = client.post("/food/donations", json={
            "category_id": 1,
            "title": "Past Deadline",
            "quantity": 5,
            "quantity_unit": "servings",
            "is_vegetarian": True,
            "prepared_at": _past(2),
            "collection_deadline": _past(1),
            "pickup_address": "Test Address",
        }, headers={"Authorization": f"Bearer {donor_auth}"})
        assert r.status_code == 422  # Validation error

    def test_zero_quantity_rejected(self, client, donor_auth):
        r = client.post("/food/donations", json={
            "category_id": 1,
            "title": "Zero Qty",
            "quantity": 0,
            "quantity_unit": "servings",
            "is_vegetarian": True,
            "prepared_at": _future(-1),
            "collection_deadline": _future(10),
            "pickup_address": "Test",
        }, headers={"Authorization": f"Bearer {donor_auth}"})
        assert r.status_code == 422


class TestDonationListing:
    def test_public_can_list_donations(self, client):
        r = client.get("/food/donations")
        assert r.status_code == 200
        data = r.json()
        assert "items" in data
        assert "total" in data
        assert "pages" in data

    def test_search_filter_works(self, client):
        r = client.get("/food/donations?search=rice")
        assert r.status_code == 200

    def test_category_filter_works(self, client):
        r = client.get("/food/donations?category_id=1")
        assert r.status_code == 200

    def test_vegetarian_filter_works(self, client):
        r = client.get("/food/donations?is_vegetarian=true")
        assert r.status_code == 200
        for d in r.json()["items"]:
            assert d["is_vegetarian"] is True

    def test_pagination_works(self, client):
        r = client.get("/food/donations?page=1&page_size=5")
        assert r.status_code == 200
        data = r.json()
        assert len(data["items"]) <= 5
