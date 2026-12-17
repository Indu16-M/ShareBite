"""
Test data management for ShareBite automation.
All credentials and test inputs in one place.
"""
import uuid
from automation.config.settings import config


def unique_email(prefix: str = "test") -> str:
    return f"{prefix}_{uuid.uuid4().hex[:8]}@testmail.com"


# ── Existing accounts ────────────────────────────────────────────────────────

ADMIN = {
    "email": config.ADMIN_EMAIL,
    "password": config.ADMIN_PASSWORD,
    "role": "admin",
    "name": "ShareBite Admin",
}

DONOR = {
    "email": config.DONOR_EMAIL,
    "password": config.DONOR_PASSWORD,
    "role": "donor",
    "name": "Audit Donor",
}

RECIPIENT = {
    "email": config.RECIPIENT_EMAIL,
    "password": config.RECIPIENT_PASSWORD,
    "role": "recipient",
    "name": "Audit Recipient",
}

# ── Registration test data ────────────────────────────────────────────────────

VALID_REGISTRATION = {
    "full_name": "Selenium Test User",
    "email": unique_email("selenium"),
    "password": "Test@12345",
    "confirm_password": "Test@12345",
    "role": "recipient",
}

INVALID_REGISTRATION_CASES = [
    {"name": "empty_name",        "full_name": "",           "email": unique_email(), "password": "Test@12345",  "confirm": "Test@12345",  "expect_error": True},
    {"name": "invalid_email",     "full_name": "Test User",  "email": "notanemail",   "password": "Test@12345",  "confirm": "Test@12345",  "expect_error": True},
    {"name": "weak_password",     "full_name": "Test User",  "email": unique_email(), "password": "weak",        "confirm": "weak",        "expect_error": True},
    {"name": "no_uppercase",      "full_name": "Test User",  "email": unique_email(), "password": "test12345",   "confirm": "test12345",   "expect_error": True},
    {"name": "no_number",         "full_name": "Test User",  "email": unique_email(), "password": "TestPassword","confirm": "TestPassword","expect_error": True},
    {"name": "mismatch_confirm",  "full_name": "Test User",  "email": unique_email(), "password": "Test@12345",  "confirm": "Different@1", "expect_error": True},
    {"name": "short_password",    "full_name": "Test User",  "email": unique_email(), "password": "T@1",         "confirm": "T@1",         "expect_error": True},
]

# ── Food search test data ─────────────────────────────────────────────────────

SEARCH_TERMS = ["rice", "curry", "bread", "vegetables", "dal", "meals", "xyz_no_result"]

FOOD_FILTERS = [
    {"label": "Vegetarian", "value": "true"},
    {"label": "Non-Vegetarian", "value": "false"},
]

# ── Navigation URLs (relative to BASE_URL) ───────────────────────────────────

PUBLIC_ROUTES = [
    {"path": "/",              "title_contains": "ShareBite"},
    {"path": "/food",          "title_contains": "ShareBite"},
    {"path": "/about",         "title_contains": "ShareBite"},
    {"path": "/how-it-works",  "title_contains": "ShareBite"},
    {"path": "/contact",       "title_contains": "ShareBite"},
    {"path": "/login",         "title_contains": "ShareBite"},
    {"path": "/register",      "title_contains": "ShareBite"},
    {"path": "/forgot-password","title_contains": "ShareBite"},
]

PROTECTED_ROUTES = [
    "/dashboard/admin",
    "/dashboard/donor",
    "/dashboard/recipient",
    "/dashboard/ngo",
    "/dashboard/volunteer",
    "/notifications",
    "/profile",
]

# ── UI element selectors ──────────────────────────────────────────────────────

SELECTORS = {
    "login_email":    "[data-testid='email-input']",
    "login_password": "[data-testid='password-input']",
    "login_button":   "[data-testid='login-button']",
    "register_form":  "[data-testid='register-form']",
    "fullname":       "[data-testid='fullname-input']",
    "reg_email":      "[data-testid='email-input']",
    "reg_password":   "[data-testid='password-input']",
    "reg_confirm":    "[data-testid='confirm-password-input']",
    "reg_button":     "[data-testid='register-button']",
    "search_input":   "[data-testid='search-input']",
    "category_filter":"[data-testid='category-filter']",
    "veg_filter":     "[data-testid='veg-filter']",
    "admin_stats":    "[data-testid='admin-stats']",
    "donor_stats":    "[data-testid='donor-stats']",
    "donation_title": "[data-testid='donation-title']",
    "submit_donation":"[data-testid='submit-donation']",
}
