"""
Selenium tests for the ShareBite homepage.
Run: pytest tests/selenium/test_homepage.py -v --html=tests/reports/homepage.html
"""
import pytest
from selenium.webdriver.common.by import By
from .pages.home_page import HomePage


class TestHomepage:
    @pytest.fixture(autouse=True)
    def setup(self, driver):
        self.page = HomePage(driver)
        self.page.go_home()

    def test_page_loads_successfully(self):
        title = self.page.driver.title
        assert "ShareBite" in title

    def test_hero_heading_visible(self):
        assert self.page.is_hero_visible(), "Hero heading not found"

    def test_donate_food_button_exists(self):
        self.page.wait_for_element(*HomePage.DONATE_BTN)

    def test_find_food_button_exists(self):
        self.page.wait_for_element(*HomePage.FIND_FOOD_BTN)

    def test_navigation_has_login_link(self):
        self.page.wait_for_element(*HomePage.NAV_LOGIN)

    def test_navigation_has_register_link(self):
        self.page.wait_for_element(*HomePage.NAV_REGISTER)

    def test_stats_section_visible(self):
        self.page.wait_for_element(*HomePage.STATS_SECTION)

    def test_how_it_works_section_visible(self):
        self.page.wait_for_element(*HomePage.HOW_IT_WORKS)

    def test_footer_visible(self):
        self.page.wait_for_element(*HomePage.FOOTER)

    def test_browse_food_link_works(self):
        self.page.click(*HomePage.NAV_BROWSE)
        self.page.wait.until(lambda d: '/food' in d.current_url)
        assert '/food' in self.page.get_url()
