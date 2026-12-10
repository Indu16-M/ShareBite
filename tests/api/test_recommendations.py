"""
API tests for the AI recommendation endpoint.
"""
import pytest
import httpx
from faker import Faker

BASE_URL = "http://localhost:8000/api/v1"
fake = Faker()


@pytest.fixture(scope="module")
def client():
    with httpx.Client(base_url=BASE_URL, timeout=15) as c:
        yield c


@pytest.fixture(scope="module")
def recipient_auth(client):
    email = fake.email()
    r = client.post("/auth/register", json={
        "email": email, "password": "Test@12345",
        "role": "recipient", "full_name": "Rec User",
    })
    return r.json()["access_token"]


class TestRecommendations:
    def test_recipient_can_get_recommendations(self, client, recipient_auth):
        r = client.get("/recommendations/", headers={"Authorization": f"Bearer {recipient_auth}"})
        assert r.status_code == 200
        data = r.json()
        assert "recommendations" in data
        assert "model_type" in data
        assert data["model_type"] == "rule_based"

    def test_response_includes_model_note(self, client, recipient_auth):
        r = client.get("/recommendations/", headers={"Authorization": f"Bearer {recipient_auth}"})
        data = r.json()
        assert "model_note" in data
        # Must not make false ML claims
        note = data["model_note"].lower()
        assert "rule" in note or "weighted" in note

    def test_scores_are_between_0_and_100(self, client, recipient_auth):
        r = client.get("/recommendations/", headers={"Authorization": f"Bearer {recipient_auth}"})
        for rec in r.json()["recommendations"]:
            assert 0 <= rec["score"] <= 100

    def test_unauthenticated_cannot_access(self, client):
        r = client.get("/recommendations/")
        assert r.status_code == 403

    def test_donor_cannot_access_recommendations(self, client):
        email = fake.email()
        reg = client.post("/auth/register", json={
            "email": email, "password": "Test@12345",
            "role": "donor", "full_name": "Donor User",
        })
        token = reg.json()["access_token"]
        r = client.get("/recommendations/", headers={"Authorization": f"Bearer {token}"})
        assert r.status_code == 403

    def test_top_n_parameter_respected(self, client, recipient_auth):
        r = client.get("/recommendations/?top_n=3", headers={"Authorization": f"Bearer {recipient_auth}"})
        assert r.status_code == 200
        recs = r.json()["recommendations"]
        assert len(recs) <= 3
