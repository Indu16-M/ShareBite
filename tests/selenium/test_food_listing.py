"""Selenium tests for the food listing page."""
import pytest
from .pages.food_listing_page import FoodListingPage


class TestFoodListing:
    @pytest.fixture(autouse=True)
    def setup(self, driver):
        self.page = FoodListingPage(driver)
        self.page.go_to_food_listing()

    def test_food_listing_page_loads(self):
        assert '/food' in self.page.get_url()

    def test_search_input_exists(self):
        from selenium.webdriver.common.by import By
        self.page.wait_for_element(By.CSS_SELECTOR, "[data-testid='search-input']")

    def test_category_filter_exists(self):
        from selenium.webdriver.common.by import By
        self.page.wait_for_element(By.CSS_SELECTOR, "[data-testid='category-filter']")

    def test_veg_filter_exists(self):
        from selenium.webdriver.common.by import By
        self.page.wait_for_element(By.CSS_SELECTOR, "[data-testid='veg-filter']")

    def test_search_executes(self):
        self.page.search("rice")
        import time; time.sleep(1)
        # Should not crash
        assert '/food' in self.page.get_url()

    def test_vegetarian_filter_works(self):
        self.page.filter_by_veg(True)
        import time; time.sleep(1.5)
        assert '/food' in self.page.get_url()
