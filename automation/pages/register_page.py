"""Registration Page Object."""
from selenium.webdriver.common.by import By
from .base_page import BasePage


class RegisterPage(BasePage):
    FULLNAME_INPUT  = (By.CSS_SELECTOR, "[data-testid='fullname-input']")
    EMAIL_INPUT     = (By.CSS_SELECTOR, "[data-testid='email-input']")
    PASSWORD_INPUT  = (By.CSS_SELECTOR, "[data-testid='password-input']")
    CONFIRM_INPUT   = (By.CSS_SELECTOR, "[data-testid='confirm-password-input']")
    REGISTER_BTN    = (By.CSS_SELECTOR, "[data-testid='register-button']")
    REGISTER_FORM   = (By.CSS_SELECTOR, "[data-testid='register-form']")
    ERROR_MSGS      = (By.CSS_SELECTOR, ".text-red-500")
    LOGIN_LINK      = (By.XPATH, "//a[contains(@href,'/login')]")
    ROLE_DONOR      = (By.XPATH, "//button[.//div[contains(text(),'Food Donor')]]")
    ROLE_RECIPIENT  = (By.XPATH, "//button[.//div[contains(text(),'Recipient')]]")
    ROLE_NGO        = (By.XPATH, "//button[.//div[contains(text(),'NGO')]]")
    ROLE_VOLUNTEER  = (By.XPATH, "//button[.//div[contains(text(),'Volunteer')]]")

    def open(self):
        self.navigate("/register")

    def register(self, full_name: str, email: str, password: str,
                 confirm: str, role: str = "recipient"):
        self.find(*self.FULLNAME_INPUT)
        # Select role
        role_map = {
            "donor":     self.ROLE_DONOR,
            "recipient": self.ROLE_RECIPIENT,
            "ngo":       self.ROLE_NGO,
            "volunteer": self.ROLE_VOLUNTEER,
        }
        if role in role_map:
            try:
                self.click(*role_map[role])
            except Exception:
                pass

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

    def is_form_visible(self) -> bool:
        return self.is_visible(*self.REGISTER_FORM)

    def click_login_link(self):
        self.click(*self.LOGIN_LINK)
