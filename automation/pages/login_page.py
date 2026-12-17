"""Login Page Object."""
from selenium.webdriver.common.by import By
from .base_page import BasePage


class LoginPage(BasePage):
    EMAIL_INPUT    = (By.CSS_SELECTOR, "[data-testid='email-input']")
    PASSWORD_INPUT = (By.CSS_SELECTOR, "[data-testid='password-input']")
    LOGIN_BTN      = (By.CSS_SELECTOR, "[data-testid='login-button']")
    ERROR_MSG      = (By.CSS_SELECTOR, ".text-red-500, [role='alert']")
    REGISTER_LINK  = (By.XPATH, "//a[contains(@href,'/register')]")
    FORGOT_LINK    = (By.XPATH, "//a[contains(@href,'forgot')]")
    SHOW_PWD_BTN   = (By.XPATH, "//button[@type='button' and .//*[local-name()='svg']]")
    SHAREBITE_LOGO = (By.XPATH, "//span[text()='ShareBite']")
    DEMO_CREDS     = (By.XPATH, "//*[contains(text(),'Demo')]")

    def open(self):
        self.navigate("/login")

    def login(self, email: str, password: str):
        self.type_text(*self.EMAIL_INPUT, email)
        self.type_text(*self.PASSWORD_INPUT, password)
        self.click(*self.LOGIN_BTN)

    def is_error_shown(self) -> bool:
        try:
            errs = self.find_all(*self.ERROR_MSG)
            return any(e.is_displayed() for e in errs)
        except Exception:
            return False

    def is_on_login_page(self) -> bool:
        return "/login" in self.get_url()

    def click_register_link(self):
        self.click(*self.REGISTER_LINK)

    def click_forgot_password(self):
        self.click(*self.FORGOT_LINK)

    def toggle_password_visibility(self):
        self.click(*self.SHOW_PWD_BTN)

    def is_logo_visible(self) -> bool:
        return self.is_visible(*self.SHAREBITE_LOGO)
