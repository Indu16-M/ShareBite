"""Selenium tests for role-based access control."""
import pytest
from selenium.webdriver.common.by import By
import time


class TestAuthorization:
    def test_unauthenticated_redirected_from_donor_dashboard(self, driver):
        # Ensure logged out
        driver.get("http://localhost:5173/login")
        time.sleep(1)

        driver.get("http://localhost:5173/dashboard/donor")
        time.sleep(2)
        url = driver.current_url
        assert '/login' in url or '/dashboard' not in url, f"Expected redirect to login, got {url}"

    def test_unauthenticated_redirected_from_admin_dashboard(self, driver):
        driver.get("http://localhost:5173/login")
        time.sleep(1)
        driver.get("http://localhost:5173/dashboard/admin")
        time.sleep(2)
        url = driver.current_url
        assert '/login' in url or '/dashboard' not in url

    def test_unauthenticated_can_access_food_listing(self, driver):
        driver.get("http://localhost:5173/food")
        time.sleep(2)
        assert '/food' in driver.current_url

    def test_unauthenticated_can_access_landing(self, driver):
        driver.get("http://localhost:5173/")
        time.sleep(1)
        assert 'localhost:5173' in driver.current_url
