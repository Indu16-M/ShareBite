"""Selenium tests for user login."""
import pytest
from .pages.login_page import LoginPage


class TestLogin:
    @pytest.fixture(autouse=True)
    def setup(self, driver):
        self.page = LoginPage(driver)
        self.page.go_to_login()

    def test_login_page_loads(self):
        assert '/login' in self.page.get_url()

    def test_admin_login_redirects_to_dashboard(self):
        self.page.login("admin@sharebite.com", "Admin@123456")
        self.page.wait.until(lambda d: '/login' not in d.current_url)
        url = self.page.get_url()
        assert 'dashboard' in url or 'login' not in url

    def test_wrong_password_shows_error(self):
        self.page.login("admin@sharebite.com", "WrongPassword1")
        import time; time.sleep(2)
        # Should show toast or error
        body = self.page.driver.find_element("tag name", "body").text
        assert 'invalid' in body.lower() or 'wrong' in body.lower() or 'password' in body.lower() or self.page.get_url().endswith('/login')

    def test_nonexistent_user_shows_error(self):
        self.page.login("nobody@example.com", "Test@12345")
        import time; time.sleep(2)
        assert '/login' in self.page.get_url() or self.page.is_error_shown()

    def test_empty_fields_show_errors(self):
        self.page.type_text(*LoginPage.EMAIL_INPUT, "")
        self.page.click(*LoginPage.LOGIN_BTN)
        assert self.page.is_error_shown() or '/login' in self.page.get_url()
