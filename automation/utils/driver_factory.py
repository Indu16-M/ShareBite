"""
WebDriver factory with retry logic and headless support.
"""
import os
import logging
from selenium import webdriver
from selenium.webdriver.chrome.service import Service
from selenium.webdriver.chrome.options import Options
from webdriver_manager.chrome import ChromeDriverManager
from automation.config.settings import config

logger = logging.getLogger(__name__)


def create_driver() -> webdriver.Chrome:
    """Create and return a configured Chrome WebDriver instance."""
    options = Options()

    if config.HEADLESS:
        options.add_argument("--headless=new")

    options.add_argument("--no-sandbox")
    options.add_argument("--disable-dev-shm-usage")
    options.add_argument("--disable-gpu")
    options.add_argument("--disable-extensions")
    options.add_argument("--disable-popup-blocking")
    options.add_argument("--ignore-certificate-errors")
    options.add_argument(f"--window-size={config.WINDOW_WIDTH},{config.WINDOW_HEIGHT}")
    options.add_argument("--log-level=3")
    options.add_experimental_option("excludeSwitches", ["enable-logging"])

    for attempt in range(1, config.MAX_RETRIES + 2):
        try:
            service = Service(ChromeDriverManager().install())
            driver = webdriver.Chrome(service=service, options=options)
            driver.implicitly_wait(config.IMPLICIT_WAIT)
            driver.set_page_load_timeout(config.PAGE_LOAD_TIMEOUT)
            driver.set_window_size(config.WINDOW_WIDTH, config.WINDOW_HEIGHT)
            logger.info("WebDriver created successfully")
            return driver
        except Exception as e:
            logger.warning(f"Driver creation attempt {attempt} failed: {e}")
            if attempt > config.MAX_RETRIES:
                raise
    raise RuntimeError("Failed to create WebDriver after retries")
