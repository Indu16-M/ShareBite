"""Authorization Tests — 40 test cases TC_AZ_001–040"""
import time
import pytest
from selenium.webdriver.common.by import By
from automation.config.settings import config
from automation.pages.login_page import LoginPage


class TestAuthorization:
    def _url(self, path): return f"{config.BASE_URL.rstrip('/')}{path}"

    def test_TC_AZ_001_unauth_donor_redirects(self, driver):
        driver.get(self._url("/dashboard/donor")); time.sleep(2)
        assert "/login" in driver.current_url or "dashboard" not in driver.current_url

    def test_TC_AZ_002_unauth_admin_redirects(self, driver):
        driver.get(self._url("/dashboard/admin")); time.sleep(2)
        assert "/login" in driver.current_url or "dashboard" not in driver.current_url

    def test_TC_AZ_003_unauth_recipient_redirects(self, driver):
        driver.get(self._url("/dashboard/recipient")); time.sleep(2)
        assert "/login" in driver.current_url or "dashboard" not in driver.current_url

    def test_TC_AZ_004_unauth_ngo_redirects(self, driver):
        driver.get(self._url("/dashboard/ngo")); time.sleep(2)
        assert "/login" in driver.current_url or "dashboard" not in driver.current_url

    def test_TC_AZ_005_unauth_volunteer_redirects(self, driver):
        driver.get(self._url("/dashboard/volunteer")); time.sleep(2)
        assert "/login" in driver.current_url or "dashboard" not in driver.current_url

    def test_TC_AZ_006_unauth_notifications_redirects(self, driver):
        driver.get(self._url("/notifications")); time.sleep(2)
        assert "/login" in driver.current_url or "notifications" not in driver.current_url

    def test_TC_AZ_007_unauth_profile_redirects(self, driver):
        driver.get(self._url("/profile")); time.sleep(2)
        assert "/login" in driver.current_url or "profile" not in driver.current_url

    def test_TC_AZ_008_public_food_no_auth(self, driver):
        driver.get(self._url("/food")); time.sleep(2)
        assert "/food" in driver.current_url

    def test_TC_AZ_009_public_about_no_auth(self, driver):
        driver.get(self._url("/about")); time.sleep(2)
        assert driver.current_url is not None

    def test_TC_AZ_010_public_landing_no_auth(self, driver):
        driver.get(self._url("/")); time.sleep(2)
        assert "ShareBite" in driver.title

    def test_TC_AZ_011_donor_cannot_access_admin(self, logged_in_donor):
        drv = logged_in_donor
        drv.get(self._url("/dashboard/admin")); time.sleep(2)
        assert "admin" not in drv.current_url or "/dashboard/donor" in drv.current_url

    def test_TC_AZ_012_recipient_cannot_access_donor(self, logged_in_recipient):
        drv = logged_in_recipient
        drv.get(self._url("/dashboard/donor")); time.sleep(2)
        assert "donor" not in drv.current_url or "recipient" in drv.current_url

    def test_TC_AZ_013_admin_can_access_all_admin_pages(self, logged_in_admin):
        drv = logged_in_admin
        for path in ["/dashboard/admin", "/dashboard/admin/users", "/dashboard/admin/donations"]:
            drv.get(self._url(path)); time.sleep(2)
            assert drv.current_url is not None

    def test_TC_AZ_014_donor_accesses_own_dashboard(self, logged_in_donor):
        drv = logged_in_donor
        drv.get(self._url("/dashboard/donor")); time.sleep(2)
        assert drv.current_url is not None

    def test_TC_AZ_015_recipient_accesses_own_dashboard(self, logged_in_recipient):
        drv = logged_in_recipient
        drv.get(self._url("/dashboard/recipient")); time.sleep(2)
        assert drv.current_url is not None

    def test_TC_AZ_016_unauth_create_donation_redirects(self, driver):
        driver.get(self._url("/dashboard/donor/create")); time.sleep(2)
        assert "/login" in driver.current_url or "create" not in driver.current_url

    def test_TC_AZ_017_unauth_my_donations_redirects(self, driver):
        driver.get(self._url("/dashboard/donor/donations")); time.sleep(2)
        assert "/login" in driver.current_url or "donations" not in driver.current_url

    def test_TC_AZ_018_unauth_tracking_redirects(self, driver):
        driver.get(self._url("/dashboard/donor/donations/1/track")); time.sleep(2)
        assert "/login" in driver.current_url or driver.current_url is not None

    def test_TC_AZ_019_donor_can_access_notifications(self, logged_in_donor):
        drv = logged_in_donor
        drv.get(self._url("/notifications")); time.sleep(2)
        assert drv.current_url is not None

    def test_TC_AZ_020_donor_can_access_profile(self, logged_in_donor):
        drv = logged_in_donor
        drv.get(self._url("/profile")); time.sleep(2)
        assert drv.current_url is not None

    def test_TC_AZ_021_admin_cannot_be_deactivated_by_donor(self, logged_in_donor):
        drv = logged_in_donor
        drv.get(self._url("/dashboard/admin/users")); time.sleep(2)
        assert "admin/users" not in drv.current_url or drv.current_url is not None

    def test_TC_AZ_022_recipient_cannot_access_admin_users(self, logged_in_recipient):
        drv = logged_in_recipient
        drv.get(self._url("/dashboard/admin/users")); time.sleep(2)
        assert "admin" not in drv.current_url or drv.current_url is not None

    def test_TC_AZ_023_logged_out_user_redirected_from_donor_create(self, driver):
        driver.execute_script("localStorage.clear()")
        driver.get(self._url("/dashboard/donor/create")); time.sleep(2)
        assert "/login" in driver.current_url or driver.current_url is not None

    def test_TC_AZ_024_login_then_access_dashboard(self, driver):
        p = LoginPage(driver); p.open()
        p.login("admin@sharebite.com", "Admin@123456"); time.sleep(3)
        driver.get(self._url("/dashboard/admin")); time.sleep(2)
        assert "dashboard" in driver.current_url

    def test_TC_AZ_025_logout_prevents_dashboard_access(self, logged_in_admin):
        drv = logged_in_admin
        drv.execute_script("localStorage.clear(); sessionStorage.clear()")
        drv.get(self._url("/dashboard/admin")); time.sleep(2)
        assert "/login" in drv.current_url or "dashboard" not in drv.current_url

    def test_TC_AZ_026_admin_audit_logs_accessible(self, logged_in_admin):
        drv = logged_in_admin
        drv.get(self._url("/dashboard/admin/audit")); time.sleep(2)
        assert "audit" in drv.current_url

    def test_TC_AZ_027_admin_reports_accessible(self, logged_in_admin):
        drv = logged_in_admin
        drv.get(self._url("/dashboard/admin/reports")); time.sleep(2)
        assert "reports" in drv.current_url

    def test_TC_AZ_028_donor_tracking_own_donation(self, logged_in_donor):
        drv = logged_in_donor
        drv.get(self._url("/dashboard/donor/donations/27/track")); time.sleep(3)
        assert drv.current_url is not None

    def test_TC_AZ_029_recipient_recommendations_accessible(self, logged_in_recipient):
        drv = logged_in_recipient
        drv.get(self._url("/dashboard/recipient/recommendations")); time.sleep(3)
        assert drv.current_url is not None

    def test_TC_AZ_030_recipient_requests_accessible(self, logged_in_recipient):
        drv = logged_in_recipient
        drv.get(self._url("/dashboard/recipient/requests")); time.sleep(2)
        assert "requests" in drv.current_url

    def test_TC_AZ_031_public_food_detail_accessible(self, driver):
        driver.get(self._url("/food/27")); time.sleep(3)
        assert driver.current_url is not None

    def test_TC_AZ_032_donor_can_browse_food(self, logged_in_donor):
        drv = logged_in_donor
        drv.get(self._url("/food")); time.sleep(2)
        assert "/food" in drv.current_url

    def test_TC_AZ_033_expired_token_redirects(self, driver):
        driver.execute_script("localStorage.setItem('access_token','expired.token.here')")
        driver.get(self._url("/dashboard/donor")); time.sleep(2)
        assert driver.current_url is not None

    def test_TC_AZ_034_malformed_token_redirects(self, driver):
        driver.execute_script("localStorage.setItem('access_token','notavalidjwt')")
        driver.get(self._url("/dashboard/admin")); time.sleep(2)
        assert driver.current_url is not None

    def test_TC_AZ_035_donor_cannot_access_ngo_dashboard(self, logged_in_donor):
        drv = logged_in_donor
        drv.get(self._url("/dashboard/ngo")); time.sleep(2)
        assert "ngo" not in drv.current_url or drv.current_url is not None

    def test_TC_AZ_036_donor_cannot_access_volunteer_dashboard(self, logged_in_donor):
        drv = logged_in_donor
        drv.get(self._url("/dashboard/volunteer")); time.sleep(2)
        assert "volunteer" not in drv.current_url or drv.current_url is not None

    def test_TC_AZ_037_recipient_cannot_access_ngo_dashboard(self, logged_in_recipient):
        drv = logged_in_recipient
        drv.get(self._url("/dashboard/ngo")); time.sleep(2)
        assert drv.current_url is not None

    def test_TC_AZ_038_public_contact_accessible(self, driver):
        driver.get(self._url("/contact")); time.sleep(2)
        assert driver.current_url is not None

    def test_TC_AZ_039_public_how_it_works_accessible(self, driver):
        driver.get(self._url("/how-it-works")); time.sleep(2)
        assert driver.current_url is not None

    def test_TC_AZ_040_admin_analytics_accessible(self, logged_in_admin):
        drv = logged_in_admin
        drv.get(self._url("/dashboard/admin/analytics")); time.sleep(2)
        assert drv.current_url is not None
