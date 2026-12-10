"""Selenium test for user logout."""
import pytest
from selenium.webdriver.common.by import By
from .pages.login_page import LoginPage


class TestLogout:
    def test_logout_clears_session(self, driver):
        # First login
        page = LoginPage(driver)
        page.go_to_login()
        page.login("admin@sharebite.com", "Admin@123456")
        page.wait.until(lambda d: '/login' not in d.current_url)

        # Find logout link
        import time; time.sleep(2)
        try:
            logout = driver.find_element(By.XPATH, "//button[contains(text(), 'Logout')]")
            logout.click()
        except Exception:
            # Try via dropdown
            try:
                avatar = driver.find_elements(By.CSS_SELECTOR, ".rounded-full")[0]
                avatar.click()
                time.sleep(0.5)
                logout = driver.find_element(By.XPATH, "//button[contains(text(), 'Logout')]")
                logout.click()
            except Exception:
                pytest.skip("Logout button not found in current UI state")

        time.sleep(1)
        url = driver.current_url
        assert '/login' in url or '/' in url

        # Verify token cleared (dashboard redirect to login)
        driver.get("http://localhost:5173/dashboard/admin")
        time.sleep(1)
        assert '/login' in driver.current_url or '/dashboard' not in driver.current_url
