"""Selenium tests for user registration."""
import pytest
import uuid
from .pages.register_page import RegisterPage


def unique_email():
    return f"test_{uuid.uuid4().hex[:8]}@testmail.com"


class TestRegistration:
    @pytest.fixture(autouse=True)
    def setup(self, driver):
        self.page = RegisterPage(driver)
        self.page.go_to_register()

    def test_register_page_loads(self):
        assert '/register' in self.page.get_url()

    def test_successful_registration(self, driver):
        from selenium.webdriver.common.by import By
        self.page.wait_for_element(By.CSS_SELECTOR, "[data-testid='register-form']")
        self.page.register(
            full_name="Selenium Test User",
            email=unique_email(),
            password="Test@12345",
            confirm="Test@12345",
        )
        # Should redirect away from /register on success
        self.page.wait.until(lambda d: '/register' not in d.current_url or 'dashboard' in d.current_url)

    def test_mismatched_passwords_shows_error(self):
        self.page.register(
            full_name="Test User",
            email=unique_email(),
            password="Test@12345",
            confirm="DifferentPass1",
        )
        assert self.page.has_errors(), "Expected password mismatch error"

    def test_weak_password_shows_error(self):
        self.page.register(
            full_name="Weak Pass",
            email=unique_email(),
            password="weak",
            confirm="weak",
        )
        assert self.page.has_errors(), "Expected weak password error"

    def test_empty_name_shows_error(self):
        self.page.register(
            full_name="",
            email=unique_email(),
            password="Test@12345",
            confirm="Test@12345",
        )
        assert self.page.has_errors(), "Expected name validation error"

    def test_invalid_email_shows_error(self):
        self.page.register(
            full_name="Bad Email",
            email="not-valid-email",
            password="Test@12345",
            confirm="Test@12345",
        )
        assert self.page.has_errors(), "Expected email validation error"
