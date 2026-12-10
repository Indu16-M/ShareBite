from selenium.webdriver.common.by import By
from .base_page import BasePage


class RegisterPage(BasePage):
    FULLNAME_INPUT = (By.CSS_SELECTOR, "[data-testid='fullname-input']")
    EMAIL_INPUT = (By.CSS_SELECTOR, "[data-testid='email-input']")
    PASSWORD_INPUT = (By.CSS_SELECTOR, "[data-testid='password-input']")
    CONFIRM_INPUT = (By.CSS_SELECTOR, "[data-testid='confirm-password-input']")
    REGISTER_BTN = (By.CSS_SELECTOR, "[data-testid='register-button']")
    ERROR_MSGS = (By.CSS_SELECTOR, ".text-red-500")
    ROLE_BUTTONS = (By.CSS_SELECTOR, "[type='button']")

    def go_to_register(self):
        self.navigate_to("/register")

    def register(self, full_name: str, email: str, password: str, confirm: str):
        self.wait_for_element(*self.FULLNAME_INPUT)
        self.type_text(*self.FULLNAME_INPUT, full_name)
        self.type_text(*self.EMAIL_INPUT, email)
        self.type_text(*self.PASSWORD_INPUT, password)
        self.type_text(*self.CONFIRM_INPUT, confirm)
        self.click(*self.REGISTER_BTN)

    def has_errors(self) -> bool:
        try:
            errs = self.find_all(*self.ERROR_MSGS)
            return any(e.is_displayed() for e in errs)
        except Exception:
            return False
