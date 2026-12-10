from selenium.webdriver.common.by import By
from .base_page import BasePage


class FoodListingPage(BasePage):
    SEARCH_INPUT = (By.CSS_SELECTOR, "[data-testid='search-input']")
    CATEGORY_FILTER = (By.CSS_SELECTOR, "[data-testid='category-filter']")
    VEG_FILTER = (By.CSS_SELECTOR, "[data-testid='veg-filter']")
    FOOD_CARDS = (By.CSS_SELECTOR, ".card")
    VIEW_DETAIL_BTNS = (By.XPATH, "//a[contains(text(), 'View Details')]")

    def go_to_food_listing(self):
        self.navigate_to("/food")

    def search(self, query: str):
        self.wait_for_element(*self.SEARCH_INPUT)
        self.type_text(*self.SEARCH_INPUT, query)

    def filter_by_veg(self, is_veg: bool):
        from selenium.webdriver.support.ui import Select
        select = Select(self.find(*self.VEG_FILTER))
        select.select_by_value("true" if is_veg else "false")

    def get_card_count(self) -> int:
        try:
            cards = self.find_all(*self.FOOD_CARDS)
            return len(cards)
        except Exception:
            return 0
