from selenium.webdriver.common.by import By
from .base_page import BasePage


class HomePage(BasePage):
    # Locators
    NAV_LOGO = (By.XPATH, "//a[contains(@href, '/') and .//span[text()='ShareBite']]")
    HERO_HEADING = (By.XPATH, "//*[contains(text(), 'Share More Food')]")
    DONATE_BTN = (By.XPATH, "//a[contains(text(), 'Donate Food')]")
    FIND_FOOD_BTN = (By.XPATH, "//a[contains(text(), 'Find Food')]")
    NAV_BROWSE = (By.XPATH, "//a[contains(text(), 'Browse Food')]")
    NAV_LOGIN = (By.XPATH, "//a[contains(text(), 'Login')]")
    NAV_REGISTER = (By.XPATH, "//a[contains(text(), 'Join Free') or contains(text(), 'Register')]")
    STATS_SECTION = (By.XPATH, "//*[contains(text(), 'Meals Shared') or contains(text(), 'Active Donors')]")
    HOW_IT_WORKS = (By.XPATH, "//*[contains(text(), 'How ShareBite Works')]")
    FOOTER = (By.XPATH, "//footer")

    def go_home(self):
        self.navigate_to("/")

    def is_hero_visible(self) -> bool:
        try:
            self.wait_for_element(*self.HERO_HEADING)
            return True
        except Exception:
            return False

    def click_donate(self):
        self.click(*self.DONATE_BTN)

    def click_find_food(self):
        self.click(*self.FIND_FOOD_BTN)

    def click_login(self):
        self.click(*self.NAV_LOGIN)

    def click_register(self):
        self.click(*self.NAV_REGISTER)
