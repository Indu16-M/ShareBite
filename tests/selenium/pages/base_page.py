"""Base Page Object for ShareBite Selenium tests."""
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.common.by import By
from selenium.webdriver.remote.webdriver import WebDriver
import os

BASE_URL = os.getenv("WEB_URL", "http://localhost:5173")


class BasePage:
    def __init__(self, driver: WebDriver):
        self.driver = driver
        self.wait = WebDriverWait(driver, 15)

    def navigate_to(self, path: str = "/"):
        self.driver.get(f"{BASE_URL}{path}")

    def wait_for_element(self, by: By, value: str):
        return self.wait.until(EC.presence_of_element_located((by, value)))

    def wait_for_clickable(self, by: By, value: str):
        return self.wait.until(EC.element_to_be_clickable((by, value)))

    def wait_for_text(self, text: str):
        return self.wait.until(EC.text_to_be_present_in_element((By.TAG_NAME, "body"), text))

    def find(self, by: By, value: str):
        return self.driver.find_element(by, value)

    def find_all(self, by: By, value: str):
        return self.driver.find_elements(by, value)

    def type_text(self, by: By, value: str, text: str):
        el = self.wait_for_element(by, value)
        el.clear()
        el.send_keys(text)

    def click(self, by: By, value: str):
        el = self.wait_for_clickable(by, value)
        el.click()

    def get_title(self) -> str:
        return self.driver.title

    def get_url(self) -> str:
        return self.driver.current_url
