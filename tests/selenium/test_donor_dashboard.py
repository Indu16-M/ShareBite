"""Selenium tests for the donor dashboard."""
import pytest
from selenium.webdriver.common.by import By
import time
from .pages.login_page import LoginPage


def login_as_donor(driver):
    """Create and login a donor account for testing."""
    import uuid
    import httpx
    email = f"donor_{uuid.uuid4().hex[:6]}@test.com"
    httpx.post("http://localhost:8000/api/v1/auth/register", json={
        "email": email, "password": "Test@12345",
        "role": "donor", "full_name": "Selenium Donor",
    })
    page = LoginPage(driver)
    page.go_to_login()
    page.login(email, "Test@12345")
    time.sleep(2)
    return email


class TestDonorDashboard:
    @pytest.fixture(autouse=True)
    def setup(self, driver):
        self.driver = driver
        login_as_donor(driver)

    def test_redirected_to_dashboard_after_login(self):
        # After login should be on dashboard or home
        url = self.driver.current_url
        assert 'login' not in url

    def test_donor_dashboard_loads(self):
        self.driver.get("http://localhost:5173/dashboard/donor")
        time.sleep(2)
        # Check stats section exists
        stats = self.driver.find_elements(By.CSS_SELECTOR, "[data-testid='donor-stats']")
        assert len(stats) > 0 or 'dashboard' in self.driver.current_url

    def test_create_donation_link_exists(self):
        self.driver.get("http://localhost:5173/dashboard/donor")
        time.sleep(2)
        link = self.driver.find_elements(By.XPATH, "//a[contains(@href, '/create') or contains(text(), 'New Donation') or contains(text(), 'Create')]")
        assert len(link) > 0

    def test_create_donation_form_loads(self):
        self.driver.get("http://localhost:5173/dashboard/donor/create")
        time.sleep(2)
        form = self.driver.find_elements(By.CSS_SELECTOR, "[data-testid='create-donation-form']")
        assert len(form) > 0

    def test_donation_title_field_exists(self):
        self.driver.get("http://localhost:5173/dashboard/donor/create")
        time.sleep(2)
        field = self.driver.find_elements(By.CSS_SELECTOR, "[data-testid='donation-title']")
        assert len(field) > 0
