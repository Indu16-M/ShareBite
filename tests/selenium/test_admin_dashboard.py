"""Selenium tests for the admin dashboard."""
import pytest
from selenium.webdriver.common.by import By
import time
from .pages.login_page import LoginPage


class TestAdminDashboard:
    @pytest.fixture(autouse=True)
    def setup(self, driver):
        self.driver = driver
        page = LoginPage(driver)
        page.go_to_login()
        page.login("admin@sharebite.com", "Admin@123456")
        time.sleep(2)
        driver.get("http://localhost:5173/dashboard/admin")
        time.sleep(2)

    def test_admin_dashboard_loads(self):
        assert 'dashboard' in self.driver.current_url or 'admin' in self.driver.current_url

    def test_stats_visible(self):
        stats = self.driver.find_elements(By.CSS_SELECTOR, "[data-testid='admin-stats']")
        assert len(stats) > 0

    def test_user_management_link_works(self):
        self.driver.get("http://localhost:5173/dashboard/admin/users")
        time.sleep(2)
        assert 'users' in self.driver.current_url
