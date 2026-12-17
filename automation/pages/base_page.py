"""Base Page Object for all ShareBite pages."""
import logging
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.remote.webdriver import WebDriver
from automation.config.settings import config
from automation.utils.screenshot import take_screenshot

logger = logging.getLogger(__name__)


class BasePage:
    def __init__(self, driver: WebDriver):
        self.driver = driver
        self.wait = WebDriverWait(driver, config.EXPLICIT_WAIT)
        self.base_url = config.BASE_URL.rstrip("/")

    def navigate(self, path: str = "/"):
        url = f"{self.base_url}{path}"
        self.driver.get(url)
        self._wait_page_load()
        logger.debug(f"Navigated to {url}")

    def _wait_page_load(self):
        self.wait.until(
            lambda d: d.execute_script("return document.readyState") == "complete"
        )

    def find(self, by: By, value: str):
        return self.wait.until(EC.presence_of_element_located((by, value)))

    def find_all(self, by: By, value: str):
        return self.driver.find_elements(by, value)

    def click(self, by: By, value: str):
        el = self.wait.until(EC.element_to_be_clickable((by, value)))
        el.click()
        return el

    def type_text(self, by: By, value: str, text: str):
        el = self.find(by, value)
        el.clear()
        el.send_keys(text)
        return el

    def get_text(self, by: By, value: str) -> str:
        return self.find(by, value).text

    def is_visible(self, by: By, value: str) -> bool:
        try:
            el = self.wait.until(EC.visibility_of_element_located((by, value)))
            return el.is_displayed()
        except Exception:
            return False

    def is_present(self, by: By, value: str) -> bool:
        try:
            self.driver.find_element(by, value)
            return True
        except Exception:
            return False

    def wait_for_url(self, url_part: str):
        self.wait.until(EC.url_contains(url_part))

    def get_url(self) -> str:
        return self.driver.current_url

    def get_title(self) -> str:
        return self.driver.title

    def screenshot(self, name: str) -> str:
        return take_screenshot(self.driver, name)

    def scroll_to_bottom(self):
        self.driver.execute_script("window.scrollTo(0, document.body.scrollHeight);")

    def scroll_to_top(self):
        self.driver.execute_script("window.scrollTo(0, 0);")

    def get_page_source(self) -> str:
        return self.driver.page_source

    def refresh(self):
        self.driver.refresh()
        self._wait_page_load()

    def go_back(self):
        self.driver.back()
        self._wait_page_load()
