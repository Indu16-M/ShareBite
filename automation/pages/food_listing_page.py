"""Food Listing Page Object."""
from selenium.webdriver.common.by import By
from .base_page import BasePage


class FoodListingPage(BasePage):
    SEARCH_INPUT    = (By.CSS_SELECTOR, "[data-testid='search-input']")
    CATEGORY_FILTER = (By.CSS_SELECTOR, "[data-testid='category-filter']")
    VEG_FILTER      = (By.CSS_SELECTOR, "[data-testid='veg-filter']")
    FOOD_CARDS      = (By.CSS_SELECTOR, ".card")
    VIEW_DETAIL_BTN = (By.XPATH, "//a[contains(text(),'View Details')]")
    REQUEST_BTN     = (By.XPATH, "//button[contains(text(),'Request')]")
    PAGE_HEADER     = (By.XPATH, "//*[contains(text(),'Available Food')]")
    EMPTY_STATE     = (By.XPATH, "//*[contains(text(),'No food') or contains(text(),'Nothing')]")
    PAGINATION_NEXT = (By.XPATH, "//button[contains(text(),'Next')]")
    PAGINATION_PREV = (By.XPATH, "//button[contains(text(),'Previous')]")
    TOTAL_COUNT     = (By.XPATH, "//*[contains(text(),'donations')]")

    def open(self):
        self.navigate("/food")

    def search(self, query: str):
        self.type_text(*self.SEARCH_INPUT, query)

    def filter_by_category(self, category_index: int):
        from selenium.webdriver.support.ui import Select
        el = self.find(*self.CATEGORY_FILTER)
        Select(el).select_by_index(category_index)

    def filter_vegetarian(self):
        from selenium.webdriver.support.ui import Select
        el = self.find(*self.VEG_FILTER)
        Select(el).select_by_value("true")

    def filter_non_vegetarian(self):
        from selenium.webdriver.support.ui import Select
        el = self.find(*self.VEG_FILTER)
        Select(el).select_by_value("false")

    def clear_veg_filter(self):
        from selenium.webdriver.support.ui import Select
        el = self.find(*self.VEG_FILTER)
        Select(el).select_by_value("")

    def get_card_count(self) -> int:
        return len(self.find_all(*self.FOOD_CARDS))

    def click_first_view_details(self):
        btns = self.find_all(*self.VIEW_DETAIL_BTN)
        if btns:
            btns[0].click()

    def is_empty_state(self) -> bool:
        return self.is_present(*self.EMPTY_STATE)

    def is_header_visible(self) -> bool:
        return self.is_visible(*self.PAGE_HEADER)
