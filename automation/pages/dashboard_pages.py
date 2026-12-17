"""Dashboard Page Objects for all 5 roles."""
from selenium.webdriver.common.by import By
from .base_page import BasePage


class DonorDashboardPage(BasePage):
    STATS           = (By.CSS_SELECTOR, "[data-testid='donor-stats']")
    CREATE_BTN      = (By.XPATH, "//a[contains(text(),'New Donation') or contains(text(),'Create')]")
    MY_DONATIONS    = (By.XPATH, "//a[contains(text(),'My Donations')]")
    REQUESTS_LINK   = (By.XPATH, "//a[contains(text(),'Requests') or contains(text(),'Incoming')]")
    TRACK_BTN       = (By.XPATH, "//a[contains(text(),'Track')]")
    WELCOME_MSG     = (By.XPATH, "//*[contains(text(),'Donor Dashboard') or contains(text(),'Welcome')]")

    def open(self):
        self.navigate("/dashboard/donor")

    def is_loaded(self) -> bool:
        return self.is_visible(*self.WELCOME_MSG)

    def get_stats_count(self) -> int:
        try:
            stats = self.find(*self.STATS)
            return len(stats.find_elements(By.CSS_SELECTOR, ".card"))
        except Exception:
            return 0

    def click_create_donation(self):
        self.click(*self.CREATE_BTN)


class RecipientDashboardPage(BasePage):
    WELCOME_MSG     = (By.XPATH, "//*[contains(text(),'Recipient') or contains(text(),'Welcome')]")
    AI_RECS_BTN     = (By.XPATH, "//a[contains(text(),'Recommendation') or contains(text(),'AI')]")
    MY_REQUESTS_BTN = (By.XPATH, "//a[contains(text(),'My Requests')]")
    BROWSE_BTN      = (By.XPATH, "//a[contains(text(),'Browse')]")
    FOOD_CARDS      = (By.CSS_SELECTOR, ".card")

    def open(self):
        self.navigate("/dashboard/recipient")

    def is_loaded(self) -> bool:
        return self.is_present(*self.WELCOME_MSG)

    def get_food_count(self) -> int:
        return len(self.find_all(*self.FOOD_CARDS))


class AdminDashboardPage(BasePage):
    STATS           = (By.CSS_SELECTOR, "[data-testid='admin-stats']")
    MANAGE_USERS    = (By.XPATH, "//a[contains(text(),'Manage Users') or contains(text(),'Users')]")
    VERIFY_NGOS     = (By.XPATH, "//a[contains(text(),'Verify NGO') or contains(text(),'Organizations')]")
    REPORTS_LINK    = (By.XPATH, "//a[contains(text(),'Reports')]")
    AUDIT_LINK      = (By.XPATH, "//a[contains(text(),'Audit')]")
    WELCOME_MSG     = (By.XPATH, "//*[contains(text(),'Admin Dashboard')]")

    def open(self):
        self.navigate("/dashboard/admin")

    def is_loaded(self) -> bool:
        return self.is_visible(*self.WELCOME_MSG)

    def stats_count(self) -> int:
        try:
            stats = self.find(*self.STATS)
            return len(stats.find_elements(By.CSS_SELECTOR, "a"))
        except Exception:
            return 0

    def click_manage_users(self):
        self.click(*self.MANAGE_USERS)

    def click_verify_ngos(self):
        self.click(*self.VERIFY_NGOS)


class NGODashboardPage(BasePage):
    WELCOME_MSG   = (By.XPATH, "//*[contains(text(),'NGO Dashboard')]")
    DONATE_BTN    = (By.XPATH, "//a[contains(text(),'Donate Food')]")
    REQUESTS_BTN  = (By.XPATH, "//a[contains(text(),'Requests')]")
    ORG_LINK      = (By.XPATH, "//a[contains(text(),'Organization')]")

    def open(self):
        self.navigate("/dashboard/ngo")

    def is_loaded(self) -> bool:
        return self.is_present(*self.WELCOME_MSG)


class VolunteerDashboardPage(BasePage):
    WELCOME_MSG  = (By.XPATH, "//*[contains(text(),'Volunteer Dashboard')]")
    TASKS_LINK   = (By.XPATH, "//a[contains(text(),'Task')]")
    STATS        = (By.CSS_SELECTOR, ".card")

    def open(self):
        self.navigate("/dashboard/volunteer")

    def is_loaded(self) -> bool:
        return self.is_present(*self.WELCOME_MSG)
