"""Home / Landing Page Object."""
from selenium.webdriver.common.by import By
from .base_page import BasePage


class HomePage(BasePage):
    # Locators
    HERO_HEADING    = (By.XPATH, "//*[contains(text(),'Share More Food')]")
    DONATE_BTN      = (By.XPATH, "//a[contains(text(),'Donate Food')]")
    FIND_FOOD_BTN   = (By.XPATH, "//a[contains(text(),'Find Food')]")
    NAV_LOGO        = (By.XPATH, "//span[text()='ShareBite']")
    NAV_LOGIN       = (By.XPATH, "//a[contains(@href,'/login')]")
    NAV_REGISTER    = (By.XPATH, "//a[contains(text(),'Join Free') or contains(text(),'Register')]")
    NAV_BROWSE      = (By.XPATH, "//a[contains(text(),'Browse Food')]")
    STATS_SECTION   = (By.XPATH, "//*[contains(text(),'Meals Shared') or contains(text(),'Active Donors')]")
    HOW_IT_WORKS    = (By.XPATH, "//*[contains(text(),'How ShareBite Works')]")
    FOOTER          = (By.TAG_NAME, "footer")
    TESTIMONIALS    = (By.XPATH, "//*[contains(text(),'Community Says') or contains(text(),'Testimonials')]")
    FEATURES        = (By.XPATH, "//*[contains(text(),'Why Choose ShareBite')]")
    CTA_GET_STARTED = (By.XPATH, "//a[contains(text(),'Get Started')]")

    def open(self):
        self.navigate("/")

    def is_hero_visible(self) -> bool:
        return self.is_visible(*self.HERO_HEADING)

    def is_logo_visible(self) -> bool:
        return self.is_visible(*self.NAV_LOGO)

    def click_donate(self):
        self.click(*self.DONATE_BTN)

    def click_find_food(self):
        self.click(*self.FIND_FOOD_BTN)

    def click_login(self):
        self.click(*self.NAV_LOGIN)

    def click_register(self):
        self.click(*self.NAV_REGISTER)

    def click_browse_food(self):
        self.click(*self.NAV_BROWSE)

    def is_stats_visible(self) -> bool:
        return self.is_visible(*self.STATS_SECTION)

    def is_how_it_works_visible(self) -> bool:
        return self.is_visible(*self.HOW_IT_WORKS)

    def is_footer_visible(self) -> bool:
        return self.is_visible(*self.FOOTER)

    def scroll_and_check_testimonials(self) -> bool:
        self.scroll_to_bottom()
        return self.is_present(*self.TESTIMONIALS)
