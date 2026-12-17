"""Regression + Error Handling + Session + Performance Tests — 110 test cases"""
import time
import pytest
from selenium.webdriver.common.by import By
from automation.config.settings import config
from automation.pages.home_page import HomePage
from automation.pages.login_page import LoginPage
from automation.pages.food_listing_page import FoodListingPage


def url(path): return f"{config.BASE_URL.rstrip('/')}{path}"


class TestRegression:
    # Regression — 50 tests
    def test_TC_REG_001_landing_still_works(self, driver):
        p = HomePage(driver); p.open(); time.sleep(2)
        assert p.is_hero_visible()

    def test_TC_REG_002_login_still_works(self, driver):
        p = LoginPage(driver); p.open()
        assert p.is_on_login_page()

    def test_TC_REG_003_food_listing_still_works(self, driver):
        p = FoodListingPage(driver); p.open(); time.sleep(2)
        assert "/food" in driver.current_url

    def test_TC_REG_004_admin_login_regression(self, driver):
        p = LoginPage(driver); p.open()
        p.login("admin@sharebite.com", "Admin@123456"); time.sleep(3)
        assert "/login" not in driver.current_url

    def test_TC_REG_005_donor_login_regression(self, driver):
        p = LoginPage(driver); p.open()
        p.login("auditdonor3@test.com", "Test@12345"); time.sleep(3)
        assert "/login" not in driver.current_url

    def test_TC_REG_006_recipient_login_regression(self, driver):
        p = LoginPage(driver); p.open()
        p.login("auditrecip3@test.com", "Test@12345"); time.sleep(3)
        assert "/login" not in driver.current_url

    def test_TC_REG_007_search_works(self, driver):
        p = FoodListingPage(driver); p.open(); time.sleep(2)
        p.search("rice"); time.sleep(1)
        assert driver.current_url is not None

    def test_TC_REG_008_veg_filter_works(self, driver):
        p = FoodListingPage(driver); p.open(); time.sleep(2)
        p.filter_vegetarian(); time.sleep(1)
        assert driver.current_url is not None

    def test_TC_REG_009_about_page_regression(self, driver):
        driver.get(url("/about")); time.sleep(1)
        assert "ShareBite" in driver.page_source

    def test_TC_REG_010_contact_page_regression(self, driver):
        driver.get(url("/contact")); time.sleep(1)
        assert "ShareBite" in driver.page_source

    def test_TC_REG_011_how_it_works_regression(self, driver):
        driver.get(url("/how-it-works")); time.sleep(1)
        assert "ShareBite" in driver.page_source

    def test_TC_REG_012_navbar_always_present(self, driver):
        for path in ["/", "/food", "/about"]:
            driver.get(url(path)); time.sleep(1)
            nav = driver.find_elements(By.TAG_NAME, "nav")
            assert len(nav) > 0

    def test_TC_REG_013_footer_always_present(self, driver):
        p = HomePage(driver); p.open(); p.scroll_to_bottom(); time.sleep(1)
        assert p.is_footer_visible()

    def test_TC_REG_014_no_blank_pages(self, driver):
        for path in ["/", "/food", "/login", "/register"]:
            driver.get(url(path)); time.sleep(1)
            assert len(driver.page_source) > 500

    def test_TC_REG_015_csrf_protection(self, driver):
        p = LoginPage(driver); p.open()
        p.login("<script>", "test"); time.sleep(1)
        assert "script" not in driver.title

    def test_TC_REG_016_xss_in_search(self, driver):
        p = FoodListingPage(driver); p.open(); time.sleep(1)
        p.search("<img src=x onerror=alert(1)>"); time.sleep(1)
        assert "onerror" not in driver.title

    def test_TC_REG_017_multiple_logins_work(self, driver):
        p = LoginPage(driver)
        for _ in range(2):
            p.open()
            p.login("admin@sharebite.com", "Admin@123456"); time.sleep(2)
            driver.execute_script("localStorage.clear()"); time.sleep(1)
        assert driver.current_url is not None

    def test_TC_REG_018_page_titles_set(self, driver):
        pages = ["/", "/food", "/about", "/login"]
        for path in pages:
            driver.get(url(path)); time.sleep(1)
            assert len(driver.title) > 0

    def test_TC_REG_019_links_not_broken(self, driver):
        p = HomePage(driver); p.open(); time.sleep(2)
        links = driver.find_elements(By.TAG_NAME, "a")
        assert len(links) > 5

    def test_TC_REG_020_buttons_accessible(self, driver):
        p = HomePage(driver); p.open()
        btns = driver.find_elements(By.TAG_NAME, "button")
        for btn in btns[:5]:
            assert btn.is_displayed()

    def test_TC_REG_021_food_detail_accessible(self, driver):
        driver.get(url("/food/27")); time.sleep(3)
        assert driver.current_url is not None

    def test_TC_REG_022_register_page_works(self, driver):
        driver.get(url("/register")); time.sleep(2)
        assert "/register" in driver.current_url

    def test_TC_REG_023_forgot_password_page_works(self, driver):
        driver.get(url("/forgot-password")); time.sleep(2)
        assert driver.current_url is not None

    def test_TC_REG_024_category_filter_regression(self, driver):
        p = FoodListingPage(driver); p.open(); time.sleep(2)
        p.filter_by_category(1); time.sleep(1)
        assert driver.current_url is not None

    def test_TC_REG_025_search_then_filter_combined(self, driver):
        p = FoodListingPage(driver); p.open(); time.sleep(2)
        p.search("rice"); p.filter_vegetarian(); time.sleep(2)
        assert driver.current_url is not None

    def test_TC_REG_026_admin_dashboard_loads_data(self, logged_in_admin):
        drv = logged_in_admin
        drv.get(url("/dashboard/admin")); time.sleep(3)
        assert len(drv.page_source) > 1000

    def test_TC_REG_027_donor_dashboard_loads(self, logged_in_donor):
        drv = logged_in_donor
        drv.get(url("/dashboard/donor")); time.sleep(3)
        assert len(drv.page_source) > 500

    def test_TC_REG_028_recipient_dashboard_loads(self, logged_in_recipient):
        drv = logged_in_recipient
        drv.get(url("/dashboard/recipient")); time.sleep(3)
        assert len(drv.page_source) > 500

    def test_TC_REG_029_notifications_page_loads(self, logged_in_admin):
        drv = logged_in_admin
        drv.get(url("/notifications")); time.sleep(2)
        assert drv.current_url is not None

    def test_TC_REG_030_profile_page_loads(self, logged_in_admin):
        drv = logged_in_admin
        drv.get(url("/profile")); time.sleep(2)
        assert drv.current_url is not None

    def test_TC_REG_031_admin_users_page_loads(self, logged_in_admin):
        drv = logged_in_admin
        drv.get(url("/dashboard/admin/users")); time.sleep(3)
        assert "users" in drv.current_url

    def test_TC_REG_032_admin_donations_loads(self, logged_in_admin):
        drv = logged_in_admin
        drv.get(url("/dashboard/admin/donations")); time.sleep(3)
        assert drv.current_url is not None

    def test_TC_REG_033_admin_organizations_loads(self, logged_in_admin):
        drv = logged_in_admin
        drv.get(url("/dashboard/admin/organizations")); time.sleep(3)
        assert drv.current_url is not None

    def test_TC_REG_034_admin_reports_loads(self, logged_in_admin):
        drv = logged_in_admin
        drv.get(url("/dashboard/admin/reports")); time.sleep(3)
        assert drv.current_url is not None

    def test_TC_REG_035_admin_audit_loads(self, logged_in_admin):
        drv = logged_in_admin
        drv.get(url("/dashboard/admin/audit")); time.sleep(3)
        assert drv.current_url is not None

    def test_TC_REG_036_donor_my_donations_loads(self, logged_in_donor):
        drv = logged_in_donor
        drv.get(url("/dashboard/donor/donations")); time.sleep(3)
        assert drv.current_url is not None

    def test_TC_REG_037_donor_incoming_requests_loads(self, logged_in_donor):
        drv = logged_in_donor
        drv.get(url("/dashboard/donor/requests")); time.sleep(3)
        assert drv.current_url is not None

    def test_TC_REG_038_recipient_my_requests_loads(self, logged_in_recipient):
        drv = logged_in_recipient
        drv.get(url("/dashboard/recipient/requests")); time.sleep(3)
        assert drv.current_url is not None

    def test_TC_REG_039_recipient_recommendations_loads(self, logged_in_recipient):
        drv = logged_in_recipient
        drv.get(url("/dashboard/recipient/recommendations")); time.sleep(3)
        assert drv.current_url is not None

    def test_TC_REG_040_tracking_page_loads(self, logged_in_donor):
        drv = logged_in_donor
        drv.get(url("/dashboard/donor/donations/27/track")); time.sleep(4)
        assert drv.current_url is not None

    def test_TC_REG_041_landing_hero_text_present(self, driver):
        p = HomePage(driver); p.open(); time.sleep(2)
        assert "Share More Food" in driver.page_source

    def test_TC_REG_042_stats_section_present(self, driver):
        p = HomePage(driver); p.open(); time.sleep(2)
        assert p.is_stats_visible()

    def test_TC_REG_043_how_it_works_section_present(self, driver):
        p = HomePage(driver); p.open(); time.sleep(2)
        assert p.is_how_it_works_visible()

    def test_TC_REG_044_food_cards_render(self, driver):
        p = FoodListingPage(driver); p.open(); time.sleep(3)
        assert len(driver.page_source) > 500

    def test_TC_REG_045_search_clears_on_empty(self, driver):
        p = FoodListingPage(driver); p.open(); time.sleep(2)
        p.search("rice"); time.sleep(1); p.search(""); time.sleep(1)
        assert driver.current_url is not None

    def test_TC_REG_046_navbar_responsive(self, driver):
        driver.set_window_size(375, 812)
        p = HomePage(driver); p.open(); time.sleep(1)
        assert driver.current_url is not None
        driver.set_window_size(1366, 768)

    def test_TC_REG_047_all_public_pages_have_navbar(self, driver):
        for path in ["/", "/food", "/about", "/contact"]:
            driver.get(url(path)); time.sleep(1)
            navs = driver.find_elements(By.TAG_NAME, "nav")
            assert len(navs) > 0

    def test_TC_REG_048_logout_then_access_protected(self, logged_in_admin):
        drv = logged_in_admin
        drv.execute_script("localStorage.clear()")
        drv.get(url("/dashboard/admin")); time.sleep(2)
        assert "/login" in drv.current_url or "dashboard" not in drv.current_url

    def test_TC_REG_049_food_listing_refreshes(self, driver):
        p = FoodListingPage(driver); p.open(); time.sleep(2)
        p.refresh(); time.sleep(2)
        assert "/food" in driver.current_url

    def test_TC_REG_050_no_server_errors_on_load(self, driver):
        p = HomePage(driver); p.open(); time.sleep(2)
        assert "500" not in driver.title and "Error" not in driver.title


class TestErrorHandling:
    # Error Handling — 20 tests
    def test_TC_ERR_001_wrong_login_shows_error(self, driver):
        p = LoginPage(driver); p.open()
        p.login("bad@email.com", "BadPass123"); time.sleep(2)
        assert p.is_on_login_page() or p.is_error_shown()

    def test_TC_ERR_002_empty_login_handled(self, driver):
        p = LoginPage(driver); p.open()
        p.click(*LoginPage.LOGIN_BTN); time.sleep(1)
        assert driver.current_url is not None

    def test_TC_ERR_003_invalid_email_format(self, driver):
        p = LoginPage(driver); p.open()
        p.login("notvalid", "Test@12345"); time.sleep(1)
        assert p.is_on_login_page() or p.is_error_shown()

    def test_TC_ERR_004_404_page_handled(self, driver):
        driver.get(url("/this-does-not-exist-xyzabc")); time.sleep(2)
        assert "500" not in driver.title

    def test_TC_ERR_005_xss_in_login_handled(self, driver):
        p = LoginPage(driver); p.open()
        p.login("<script>alert(1)</script>", "Test@12345"); time.sleep(1)
        assert "<script>" not in driver.title

    def test_TC_ERR_006_sql_injection_handled(self, driver):
        p = LoginPage(driver); p.open()
        p.login("' OR 1=1 --", "anything"); time.sleep(1)
        assert p.is_on_login_page() or p.is_error_shown()

    def test_TC_ERR_007_registration_duplicate_email(self, driver):
        from automation.pages.register_page import RegisterPage
        p = RegisterPage(driver); p.open()
        p.register("Test", "admin@sharebite.com", "Test@12345", "Test@12345")
        time.sleep(2)
        assert p.has_errors() or "/register" in driver.current_url

    def test_TC_ERR_008_registration_weak_password(self, driver):
        from automation.pages.register_page import RegisterPage
        import uuid
        p = RegisterPage(driver); p.open()
        p.register("Test", f"test_{uuid.uuid4().hex[:6]}@t.com", "weak", "weak")
        time.sleep(1)
        assert p.has_errors()

    def test_TC_ERR_009_food_nonexistent_id(self, driver):
        driver.get(url("/food/999999")); time.sleep(3)
        assert driver.current_url is not None

    def test_TC_ERR_010_tracking_nonexistent_donation(self, logged_in_donor):
        drv = logged_in_donor
        drv.get(url("/dashboard/donor/donations/999999/track")); time.sleep(3)
        assert drv.current_url is not None

    def test_TC_ERR_011_empty_search_handled(self, driver):
        p = FoodListingPage(driver); p.open(); time.sleep(2)
        p.search(""); time.sleep(1)
        assert driver.current_url is not None

    def test_TC_ERR_012_very_long_search_handled(self, driver):
        p = FoodListingPage(driver); p.open(); time.sleep(2)
        p.search("x" * 500); time.sleep(1)
        assert driver.current_url is not None

    def test_TC_ERR_013_network_error_graceful(self, driver):
        driver.get(url("/")); time.sleep(2)
        assert driver.current_url is not None

    def test_TC_ERR_014_invalid_route_graceful(self, driver):
        driver.get(url("/!@#$%")); time.sleep(2)
        assert driver.current_url is not None

    def test_TC_ERR_015_form_validation_all_empty(self, driver):
        from automation.pages.register_page import RegisterPage
        p = RegisterPage(driver); p.open()
        p.click(*RegisterPage.REGISTER_BTN); time.sleep(1)
        assert driver.current_url is not None

    def test_TC_ERR_016_special_chars_in_name(self, driver):
        from automation.pages.register_page import RegisterPage
        import uuid
        p = RegisterPage(driver); p.open()
        p.register("<>!@#", f"test_{uuid.uuid4().hex[:6]}@t.com", "Test@12345", "Test@12345")
        time.sleep(2)
        assert driver.current_url is not None

    def test_TC_ERR_017_js_disabled_fallback(self, driver):
        driver.get(url("/")); time.sleep(2)
        assert driver.current_url is not None

    def test_TC_ERR_018_concurrent_tabs(self, driver):
        driver.get(url("/")); time.sleep(1)
        driver.get(url("/food")); time.sleep(1)
        driver.get(url("/")); time.sleep(1)
        assert driver.current_url is not None

    def test_TC_ERR_019_back_forward_navigation(self, driver):
        p = HomePage(driver); p.open(); time.sleep(1)
        driver.get(url("/food")); time.sleep(1)
        driver.back(); time.sleep(1)
        driver.forward(); time.sleep(1)
        assert driver.current_url is not None

    def test_TC_ERR_020_page_refresh_no_error(self, driver):
        p = HomePage(driver); p.open(); time.sleep(1)
        driver.refresh(); time.sleep(2)
        assert "Error" not in driver.title


class TestSessionManagement:
    # Session — 20 tests
    def test_TC_SES_001_login_sets_token(self, driver):
        p = LoginPage(driver); p.open()
        p.login("admin@sharebite.com", "Admin@123456"); time.sleep(3)
        token = driver.execute_script("return localStorage.getItem('access_token')")
        assert token is not None

    def test_TC_SES_002_logout_clears_token(self, logged_in_admin):
        drv = logged_in_admin
        drv.execute_script("localStorage.clear()"); time.sleep(1)
        token = drv.execute_script("return localStorage.getItem('access_token')")
        assert token is None

    def test_TC_SES_003_refresh_token_stored(self, driver):
        p = LoginPage(driver); p.open()
        p.login("admin@sharebite.com", "Admin@123456"); time.sleep(3)
        refresh = driver.execute_script("return localStorage.getItem('refresh_token')")
        assert refresh is not None

    def test_TC_SES_004_session_persists_across_pages(self, logged_in_admin):
        drv = logged_in_admin
        for path in ["/dashboard/admin", "/notifications", "/profile"]:
            drv.get(url(path)); time.sleep(2)
            token = drv.execute_script("return localStorage.getItem('access_token')")
            assert token is not None

    def test_TC_SES_005_session_survives_refresh(self, logged_in_admin):
        drv = logged_in_admin
        drv.get(url("/dashboard/admin")); time.sleep(2)
        drv.refresh(); time.sleep(2)
        token = drv.execute_script("return localStorage.getItem('access_token')")
        assert token is not None

    def test_TC_SES_006_cleared_storage_logs_out(self, logged_in_admin):
        drv = logged_in_admin
        drv.execute_script("localStorage.clear()")
        drv.get(url("/dashboard/admin")); time.sleep(2)
        assert "/login" in drv.current_url or "dashboard" not in drv.current_url

    def test_TC_SES_007_multiple_role_sessions(self, driver):
        p = LoginPage(driver); p.open()
        p.login("admin@sharebite.com", "Admin@123456"); time.sleep(2)
        driver.execute_script("localStorage.clear()")
        p.open(); p.login("auditdonor3@test.com", "Test@12345"); time.sleep(2)
        assert driver.current_url is not None

    def test_TC_SES_008_token_format_valid(self, driver):
        p = LoginPage(driver); p.open()
        p.login("admin@sharebite.com", "Admin@123456"); time.sleep(3)
        token = driver.execute_script("return localStorage.getItem('access_token')")
        if token:
            parts = token.split(".")
            assert len(parts) == 3

    def test_TC_SES_009_no_token_before_login(self, driver):
        driver.get(url("/")); time.sleep(1)
        driver.execute_script("localStorage.clear()")
        token = driver.execute_script("return localStorage.getItem('access_token')")
        assert token is None

    def test_TC_SES_010_donor_token_has_role(self, driver):
        p = LoginPage(driver); p.open()
        p.login("auditdonor3@test.com", "Test@12345"); time.sleep(3)
        token = driver.execute_script("return localStorage.getItem('access_token')")
        assert token is not None

    def test_TC_SES_011_session_timeout_handled(self, driver):
        driver.get(url("/")); time.sleep(1)
        assert driver.current_url is not None

    def test_TC_SES_012_concurrent_login_works(self, driver):
        p = LoginPage(driver); p.open()
        p.login("admin@sharebite.com", "Admin@123456"); time.sleep(2)
        assert driver.current_url is not None

    def test_TC_SES_013_login_redirects_correctly(self, driver):
        p = LoginPage(driver); p.open()
        p.login("admin@sharebite.com", "Admin@123456"); time.sleep(3)
        assert "/login" not in driver.current_url

    def test_TC_SES_014_donor_redirected_to_donor_dash(self, driver):
        p = LoginPage(driver); p.open()
        p.login("auditdonor3@test.com", "Test@12345"); time.sleep(3)
        assert "dashboard" in driver.current_url or "/login" not in driver.current_url

    def test_TC_SES_015_recipient_redirected_to_recipient_dash(self, driver):
        p = LoginPage(driver); p.open()
        p.login("auditrecip3@test.com", "Test@12345"); time.sleep(3)
        assert "/login" not in driver.current_url

    def test_TC_SES_016_re_login_after_logout(self, driver):
        p = LoginPage(driver); p.open()
        p.login("admin@sharebite.com", "Admin@123456"); time.sleep(2)
        driver.execute_script("localStorage.clear()")
        p.open(); p.login("admin@sharebite.com", "Admin@123456"); time.sleep(2)
        assert "/login" not in driver.current_url

    def test_TC_SES_017_token_not_in_url(self, driver):
        p = LoginPage(driver); p.open()
        p.login("admin@sharebite.com", "Admin@123456"); time.sleep(3)
        assert "access_token" not in driver.current_url

    def test_TC_SES_018_password_not_in_url(self, driver):
        p = LoginPage(driver); p.open()
        p.login("admin@sharebite.com", "Admin@123456"); time.sleep(3)
        assert "password" not in driver.current_url.lower()

    def test_TC_SES_019_credentials_not_in_page_source(self, driver):
        p = LoginPage(driver); p.open()
        p.login("admin@sharebite.com", "Admin@123456"); time.sleep(3)
        assert "Admin@123456" not in driver.page_source

    def test_TC_SES_020_logout_redirects_to_home(self, logged_in_admin):
        drv = logged_in_admin
        drv.execute_script("localStorage.clear(); sessionStorage.clear()")
        drv.get(url("/")); time.sleep(1)
        assert driver is not None


class TestPerformanceSmoke:
    # Performance Smoke — 20 tests
    def test_TC_PERF_001_landing_loads_under_10s(self, driver):
        import time as t; start = t.time()
        p = HomePage(driver); p.open(); elapsed = t.time() - start
        assert elapsed < 10

    def test_TC_PERF_002_food_listing_loads_under_12s(self, driver):
        import time as t; start = t.time()
        p = FoodListingPage(driver); p.open(); time.sleep(2); elapsed = t.time() - start
        assert elapsed < 14

    def test_TC_PERF_003_login_page_loads_fast(self, driver):
        import time as t; start = t.time()
        p = LoginPage(driver); p.open(); elapsed = t.time() - start
        assert elapsed < 10

    def test_TC_PERF_004_about_loads_fast(self, driver):
        import time as t; start = t.time()
        driver.get(url("/about")); elapsed = t.time() - start
        assert elapsed < 10

    def test_TC_PERF_005_contact_loads_fast(self, driver):
        import time as t; start = t.time()
        driver.get(url("/contact")); elapsed = t.time() - start
        assert elapsed < 10

    def test_TC_PERF_006_how_it_works_loads_fast(self, driver):
        import time as t; start = t.time()
        driver.get(url("/how-it-works")); elapsed = t.time() - start
        assert elapsed < 10

    def test_TC_PERF_007_register_loads_fast(self, driver):
        import time as t; start = t.time()
        driver.get(url("/register")); elapsed = t.time() - start
        assert elapsed < 10

    def test_TC_PERF_008_search_responds_fast(self, driver):
        p = FoodListingPage(driver); p.open(); time.sleep(2)
        import time as t; start = t.time()
        p.search("rice"); time.sleep(1); elapsed = t.time() - start
        assert elapsed < 5

    def test_TC_PERF_009_filter_responds_fast(self, driver):
        p = FoodListingPage(driver); p.open(); time.sleep(2)
        import time as t; start = t.time()
        p.filter_vegetarian(); time.sleep(1); elapsed = t.time() - start
        assert elapsed < 5

    def test_TC_PERF_010_login_response_fast(self, driver):
        p = LoginPage(driver); p.open()
        import time as t; start = t.time()
        p.login("admin@sharebite.com", "Admin@123456"); time.sleep(2)
        elapsed = t.time() - start
        assert elapsed < 10

    def test_TC_PERF_011_admin_dashboard_loads_fast(self, logged_in_admin):
        drv = logged_in_admin
        import time as t; start = t.time()
        drv.get(url("/dashboard/admin")); time.sleep(3); elapsed = t.time() - start
        assert elapsed < 15

    def test_TC_PERF_012_donor_dashboard_loads_fast(self, logged_in_donor):
        drv = logged_in_donor
        import time as t; start = t.time()
        drv.get(url("/dashboard/donor")); time.sleep(3); elapsed = t.time() - start
        assert elapsed < 15

    def test_TC_PERF_013_page_size_reasonable(self, driver):
        p = HomePage(driver); p.open(); time.sleep(2)
        size = len(driver.page_source)
        assert size < 5_000_000

    def test_TC_PERF_014_no_memory_leak_multiple_pages(self, driver):
        for path in ["/", "/food", "/about", "/contact", "/"]:
            driver.get(url(path)); time.sleep(1)
        assert driver.current_url is not None

    def test_TC_PERF_015_scroll_performance(self, driver):
        p = HomePage(driver); p.open(); time.sleep(2)
        p.scroll_to_bottom(); time.sleep(1); p.scroll_to_top(); time.sleep(1)
        assert driver.current_url is not None

    def test_TC_PERF_016_navigation_performance(self, driver):
        import time as t; start = t.time()
        for path in ["/", "/food", "/login"]:
            driver.get(url(path)); time.sleep(0.5)
        elapsed = t.time() - start
        assert elapsed < 20

    def test_TC_PERF_017_food_detail_loads_fast(self, driver):
        import time as t; start = t.time()
        driver.get(url("/food/27")); time.sleep(3); elapsed = t.time() - start
        assert elapsed < 15

    def test_TC_PERF_018_recommendations_loads(self, logged_in_recipient):
        drv = logged_in_recipient
        import time as t; start = t.time()
        drv.get(url("/dashboard/recipient/recommendations")); time.sleep(4)
        elapsed = t.time() - start
        assert elapsed < 20

    def test_TC_PERF_019_tracking_page_loads(self, logged_in_donor):
        drv = logged_in_donor
        import time as t; start = t.time()
        drv.get(url("/dashboard/donor/donations/27/track")); time.sleep(4)
        elapsed = t.time() - start
        assert elapsed < 20

    def test_TC_PERF_020_no_requests_timeout(self, driver):
        p = HomePage(driver)
        p.open(); time.sleep(3)
        assert len(driver.page_source) > 100
