from selenium.webdriver.common.by import By
from .base_page import BasePage


class LoginPage(BasePage):
    EMAIL_INPUT = (By.CSS_SELECTOR, "[data-testid='email-input']")
    PASSWORD_INPUT = (By.CSS_SELECTOR, "[data-testid='password-input']")
    LOGIN_BTN = (By.CSS_SELECTOR, "[data-testid='login-button']")
    ERROR_MSG = (By.CSS_SELECTOR, ".text-red-500, [role='alert']")
    REGISTER_LINK = (By.XPATH, "//a[contains(@href, '/register')]")

    def go_to_login(self):
        self.navigate_to("/login")

    def login(self, email: str, password: str):
        self.wait_for_element(*self.EMAIL_INPUT)
        self.type_text(*self.EMAIL_INPUT, email)
        self.type_text(*self.PASSWORD_INPUT, password)
        self.click(*self.LOGIN_BTN)

    def is_error_shown(self) -> bool:
        try:
            errs = self.find_all(*self.ERROR_MSG)
            return any(e.is_displayed() for e in errs)
        except Exception:
            return False

    def click_register(self):
        self.click(*self.REGISTER_LINK)
