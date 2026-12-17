"""Screenshot capture utility."""
import os
import logging
from datetime import datetime
from automation.config.settings import config

logger = logging.getLogger(__name__)


def take_screenshot(driver, name: str) -> str:
    """Capture screenshot and return file path."""
    os.makedirs(config.SCREENSHOT_DIR, exist_ok=True)
    ts = datetime.now().strftime("%Y%m%d_%H%M%S")
    filename = f"{name}_{ts}.png"
    path = os.path.join(config.SCREENSHOT_DIR, filename)
    try:
        driver.save_screenshot(path)
        logger.info(f"Screenshot saved: {path}")
        return path
    except Exception as e:
        logger.error(f"Screenshot failed: {e}")
        return ""


def take_full_page_screenshot(driver, name: str) -> str:
    """Capture full-page screenshot using JS scroll."""
    original_size = driver.get_window_size()
    required_width = driver.execute_script(
        "return document.body.parentNode.scrollWidth"
    )
    required_height = driver.execute_script(
        "return document.body.parentNode.scrollHeight"
    )
    driver.set_window_size(required_width, required_height)
    path = take_screenshot(driver, f"{name}_fullpage")
    driver.set_window_size(original_size["width"], original_size["height"])
    return path
