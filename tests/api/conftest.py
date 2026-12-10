"""
API test fixtures.
Requires backend running at http://localhost:8000
"""
import pytest
import httpx
from faker import Faker

fake = Faker()

BASE_URL = "http://localhost:8000/api/v1"


@pytest.fixture(scope="session")
def client():
    with httpx.Client(base_url=BASE_URL, timeout=15) as c:
        yield c


def _register_user(client, role: str):
    email = fake.email()
    password = "Test@12345"
    r = client.post("/auth/register", json={
        "email": email,
        "password": password,
        "role": role,
        "full_name": fake.name(),
        "city": "Delhi",
    })
    assert r.status_code == 201, f"Registration failed: {r.text}"
    return r.json(), email, password


@pytest.fixture(scope="module")
def donor_tokens(client):
    data, email, password = _register_user(client, "donor")
    return data["access_token"], data["refresh_token"], data["user"]


@pytest.fixture(scope="module")
def recipient_tokens(client):
    data, email, password = _register_user(client, "recipient")
    return data["access_token"], data["refresh_token"], data["user"]


@pytest.fixture(scope="module")
def admin_tokens(client):
    r = client.post("/auth/login", json={
        "email": "admin@sharebite.com",
        "password": "Admin@123456",
    })
    assert r.status_code == 200, f"Admin login failed: {r.text}"
    d = r.json()
    return d["access_token"], d["refresh_token"], d["user"]
