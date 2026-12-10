"""
API tests for Authentication endpoints.
Run: pytest tests/api/test_auth.py -v
Requires: Backend running at http://localhost:8000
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


class TestRegistration:
    def test_successful_registration(self, client):
        r = client.post("/auth/register", json={
            "email": fake.email(),
            "password": "Test@12345",
            "role": "recipient",
            "full_name": "Test User",
        })
        assert r.status_code == 201
        data = r.json()
        assert "access_token" in data
        assert "refresh_token" in data
        assert data["user"]["role"] == "recipient"

    def test_duplicate_email_rejected(self, client):
        email = fake.email()
        body = {"email": email, "password": "Test@12345", "role": "donor", "full_name": "Dup User"}
        r1 = client.post("/auth/register", json=body)
        assert r1.status_code == 201
        r2 = client.post("/auth/register", json=body)
        assert r2.status_code == 400
        assert "already registered" in r2.json()["detail"].lower()

    def test_weak_password_rejected(self, client):
        r = client.post("/auth/register", json={
            "email": fake.email(),
            "password": "weak",
            "role": "recipient",
            "full_name": "Weak Pass",
        })
        assert r.status_code == 422  # Pydantic validation error

    def test_invalid_email_rejected(self, client):
        r = client.post("/auth/register", json={
            "email": "not-an-email",
            "password": "Test@12345",
            "role": "recipient",
            "full_name": "Invalid",
        })
        assert r.status_code == 422

    def test_all_roles_can_register(self, client):
        for role in ["donor", "recipient", "ngo", "volunteer"]:
            r = client.post("/auth/register", json={
                "email": fake.email(),
                "password": "Test@12345",
                "role": role,
                "full_name": f"Test {role.title()}",
            })
            assert r.status_code == 201, f"Role {role} failed: {r.text}"


class TestLogin:
    def test_successful_login(self, client):
        email = fake.email()
        client.post("/auth/register", json={
            "email": email, "password": "Test@12345", "role": "recipient", "full_name": "Login Test"
        })
        r = client.post("/auth/login", json={"email": email, "password": "Test@12345"})
        assert r.status_code == 200
        data = r.json()
        assert "access_token" in data
        assert data["user"]["email"] == email

    def test_wrong_password_rejected(self, client):
        email = fake.email()
        client.post("/auth/register", json={
            "email": email, "password": "Test@12345", "role": "recipient", "full_name": "Wrong Pass"
        })
        r = client.post("/auth/login", json={"email": email, "password": "WrongPassword1"})
        assert r.status_code == 401

    def test_nonexistent_user_rejected(self, client):
        r = client.post("/auth/login", json={"email": "nobody@example.com", "password": "Test@12345"})
        assert r.status_code == 401

    def test_me_endpoint_requires_auth(self, client):
        r = client.get("/auth/me")
        assert r.status_code == 403  # Bearer scheme required

    def test_me_returns_user_with_valid_token(self, client):
        email = fake.email()
        reg = client.post("/auth/register", json={
            "email": email, "password": "Test@12345", "role": "donor", "full_name": "Me Test"
        })
        token = reg.json()["access_token"]
        r = client.get("/auth/me", headers={"Authorization": f"Bearer {token}"})
        assert r.status_code == 200
        assert r.json()["email"] == email
