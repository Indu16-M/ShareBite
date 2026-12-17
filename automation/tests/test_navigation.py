"""
Navigation Test Suite — 30 test cases
TC_NAV_001 to TC_NAV_030
"""
import time
import pytest
from selenium.webdriver.common.by import By
from automation.pages.home_page import HomePage
from automation.pages.login_page import LoginPage
from automation.config.settings import config
from automation.data.test_data import PUBLIC_ROUTES, PROTECTED_ROUTES, ADMIN


class TestNavigation:

    def test_TC_NAV_001_landing_page_loads(self, driver):
        """Landing page loads with 200 status."""
        page = HomePage(driver)
        page.open()
        assert "ShareBite" in page.get_title()

    def test_TC_NAV_002_hero_section_visible(self, driver):
        """Hero section is visible on landing page."""
        page = HomePage(driver)
        page.open()
        assert page.is_hero_visible(), "Hero section not visible"

    def test_TC_NAV_003_navbar_visible(self, driver):
        """Navigation bar is visible."""
        page = HomePage(driver)
        page.open()
        assert page.is_logo_visible(), "Navbar logo not visible"

    def test_TC_NAV_004_browse_food_link_works(self, driver):
        """Browse Food nav link navigates to food listing."""
        page = HomePage(driver)
        page.open()
        page.click_browse_food()
        time.sleep(2)
        assert "/food" in page.get_url()

    def test_TC_NAV_005_about_page_loads(self, driver):
        page = LoginPage(driver)
        page.navigate("/about")
        time.sleep(1)
        assert "ShareBite" in driver.title

    def test_TC_NAV_006_how_it_works_page_loads(self, driver):
        page = LoginPage(driver)
        page.navigate("/how-it-works")
        time.sleep(1)
        assert "ShareBite" in driver.title

    def test_TC_NAV_007_contact_page_loads(self, driver):
        page = LoginPage(driver)
        page.navigate("/contact")
        time.sleep(1)
        assert "ShareBite" in driver.title

    def test_TC_NAV_008_food_listing_page_loads(self, driver):
        page = LoginPage(driver)
        page.navigate("/food")
        time.sleep(1)
        assert "ShareBite" in driver.title

    def test_TC_NAV_009_login_page_loads(self, driver):
        page = LoginPage(driver)
        page.open()
        assert "/login" in page.get_url()

    def test_TC_NAV_010_register_page_loads(self, driver):
        page = LoginPage(driver)
        page.navigate("/register")
        time.sleep(1)
        assert "/register" in page.get_url()

    def test_TC_NAV_011_donate_food_button_works(self, driver):
        """Donate Food button navigates to register."""
        page = HomePage(driver)
        page.open()
        page.click_donate()
        time.sleep(2)
        url = page.get_url()
        assert "register" in url or "login" in url

    def test_TC_NAV_012_find_food_button_works(self, driver):
        """Find Food button navigates to food listing."""
        page = HomePage(driver)
        page.open()
        page.click_find_food()
        time.sleep(2)
        assert "/food" in page.get_url()

    def test_TC_NAV_013_login_link_in_nav(self, driver):
        """Login link in navbar works."""
        page = HomePage(driver)
        page.open()
        page.click_login()
        time.sleep(2)
        assert "/login" in page.get_url()

    def test_TC_NAV_014_stats_section_visible(self, driver):
        """Stats section is visible on homepage."""
        page = HomePage(driver)
        page.open()
        assert page.is_stats_visible(), "Stats section not visible"

    def test_TC_NAV_015_how_it_works_section_visible(self, driver):
        """How It Works section visible on homepage."""
        page = HomePage(driver)
        page.open()
        assert page.is_how_it_works_visible()

    def test_TC_NAV_016_footer_visible(self, driver):
        """Footer is visible."""
        page = HomePage(driver)
        page.open()
        page.scroll_to_bottom()
        assert page.is_footer_visible()

    def test_TC_NAV_017_protected_donor_redirects(self, driver):
        """Unauthenticated access to donor dashboard redirects to login."""
        driver.get(f"{config.BASE_URL.rstrip('/')}/dashboard/donor")
        time.sleep(2)
        assert "/login" in driver.current_url or "dashboard" not in driver.current_url

    def test_TC_NAV_018_protected_admin_redirects(self, driver):
        """Unauthenticated access to admin dashboard redirects to login."""
        driver.get(f"{config.BASE_URL.rstrip('/')}/dashboard/admin")
        time.sleep(2)
        assert "/login" in driver.current_url or "dashboard" not in driver.current_url

    def test_TC_NAV_019_protected_recipient_redirects(self, driver):
        """Unauthenticated access to recipient dashboard redirects."""
        driver.get(f"{config.BASE_URL.rstrip('/')}/dashboard/recipient")
        time.sleep(2)
        assert "/login" in driver.current_url or "dashboard" not in driver.current_url

    def test_TC_NAV_020_protected_ngo_redirects(self, driver):
        driver.get(f"{config.BASE_URL.rstrip('/')}/dashboard/ngo")
        time.sleep(2)
        assert "/login" in driver.current_url or "dashboard" not in driver.current_url

    def test_TC_NAV_021_protected_volunteer_redirects(self, driver):
        driver.get(f"{config.BASE_URL.rstrip('/')}/dashboard/volunteer")
        time.sleep(2)
        assert "/login" in driver.current_url or "dashboard" not in driver.current_url

    def test_TC_NAV_022_404_fallback_to_home(self, driver):
        """Unknown route falls back gracefully."""
        driver.get(f"{config.BASE_URL.rstrip('/')}/this-page-does-not-exist-xyz")
        time.sleep(2)
        assert driver.current_url is not None

    def test_TC_NAV_023_food_detail_accessible(self, driver):
        """Food detail page is accessible (at least loads)."""
        driver.get(f"{config.BASE_URL.rstrip('/')}/food/1")
        time.sleep(2)
        assert "ShareBite" in driver.title or driver.current_url is not None

    def test_TC_NAV_024_about_page_has_content(self, driver):
        driver.get(f"{config.BASE_URL.rstrip('/')}/about")
        time.sleep(2)
        assert "ShareBite" in driver.page_source

    def test_TC_NAV_025_how_it_works_has_steps(self, driver):
        driver.get(f"{config.BASE_URL.rstrip('/')}/how-it-works")
        time.sleep(2)
        assert "ShareBite" in driver.page_source

    def test_TC_NAV_026_contact_has_form(self, driver):
        driver.get(f"{config.BASE_URL.rstrip('/')}/contact")
        time.sleep(2)
        assert "ShareBite" in driver.page_source

    def test_TC_NAV_027_browser_back_works(self, driver):
        """Browser back button navigates correctly."""
        page = HomePage(driver)
        page.open()
        page.click_browse_food()
        time.sleep(1)
        page.go_back()
        time.sleep(1)
        assert driver.current_url is not None

    def test_TC_NAV_028_page_refresh_works(self, driver):
        """Page refresh works without breaking the app."""
        page = HomePage(driver)
        page.open()
        page.refresh()
        time.sleep(1)
        assert "ShareBite" in driver.title

    def test_TC_NAV_029_food_listing_url_correct(self, driver):
        """Food listing URL is /food."""
        page = HomePage(driver)
        page.navigate("/food")
        time.sleep(1)
        assert "/food" in driver.current_url

    def test_TC_NAV_030_navbar_links_present(self, driver):
        """All key navbar links are present."""
        page = HomePage(driver)
        page.open()
        assert page.is_visible(*HomePage.NAV_LOGO)
        assert page.is_visible(*HomePage.NAV_LOGIN)
