"""Explicit wait helpers."""
import time
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.common.by import By
from selenium.common.exceptions import TimeoutException
from automation.config.settings import config


def wait_for_element(driver, by: By, value: str, timeout: int = None):
    t = timeout or config.EXPLICIT_WAIT
    return WebDriverWait(driver, t).until(
        EC.presence_of_element_located((by, value))
    )


def wait_for_clickable(driver, by: By, value: str, timeout: int = None):
    t = timeout or config.EXPLICIT_WAIT
    return WebDriverWait(driver, t).until(
        EC.element_to_be_clickable((by, value))
    )


def wait_for_text(driver, by: By, value: str, text: str, timeout: int = None):
    t = timeout or config.EXPLICIT_WAIT
    return WebDriverWait(driver, t).until(
        EC.text_to_be_present_in_element((by, value), text)
    )


def wait_for_url_contains(driver, url_part: str, timeout: int = None):
    t = timeout or config.EXPLICIT_WAIT
    return WebDriverWait(driver, t).until(EC.url_contains(url_part))


def wait_for_page_load(driver, timeout: int = None):
    t = timeout or config.PAGE_LOAD_TIMEOUT
    WebDriverWait(driver, t).until(
        lambda d: d.execute_script("return document.readyState") == "complete"
    )


def retry(func, retries: int = 2, delay: float = 1.0):
    """Retry a function on failure."""
    last_exc = None
    for attempt in range(retries + 1):
        try:
            return func()
        except Exception as e:
            last_exc = e
            if attempt < retries:
                time.sleep(delay)
    raise last_exc
