"""
ShareBite Automation Framework - Configuration
All URLs read from environment variables. No hardcoded URLs.
"""
import os
from dataclasses import dataclass


@dataclass
class Config:
    # Base URL — must point to LIVE deployment (GitHub Pages or local)
    BASE_URL: str = os.getenv(
        "BASE_URL",
        "https://indu16-m.github.io/ShareBite/"
    )

    # Backend API URL
    API_URL: str = os.getenv("API_URL", "http://localhost:8000/api/v1")

    # Browser settings
    HEADLESS: bool = os.getenv("HEADLESS", "true").lower() == "true"
    BROWSER: str = os.getenv("BROWSER", "chrome")
    WINDOW_WIDTH: int = int(os.getenv("WINDOW_WIDTH", "1366"))
    WINDOW_HEIGHT: int = int(os.getenv("WINDOW_HEIGHT", "768"))

    # Timeouts
    IMPLICIT_WAIT: int = int(os.getenv("IMPLICIT_WAIT", "10"))
    EXPLICIT_WAIT: int = int(os.getenv("EXPLICIT_WAIT", "15"))
    PAGE_LOAD_TIMEOUT: int = int(os.getenv("PAGE_LOAD_TIMEOUT", "30"))

    # Retry
    MAX_RETRIES: int = int(os.getenv("MAX_RETRIES", "2"))
    RETRY_DELAY: float = float(os.getenv("RETRY_DELAY", "1.0"))

    # Reports
    REPORT_DIR: str = os.getenv("REPORT_DIR", "automation/reports")
    SCREENSHOT_DIR: str = os.getenv("SCREENSHOT_DIR", "automation/reports/Screenshots")
    LOG_DIR: str = os.getenv("LOG_DIR", "automation/reports/Logs")

    # Test credentials
    ADMIN_EMAIL: str = os.getenv("ADMIN_EMAIL", "admin@sharebite.com")
    ADMIN_PASSWORD: str = os.getenv("ADMIN_PASSWORD", "Admin@123456")
    DONOR_EMAIL: str = os.getenv("DONOR_EMAIL", "auditdonor3@test.com")
    DONOR_PASSWORD: str = os.getenv("DONOR_PASSWORD", "Test@12345")
    RECIPIENT_EMAIL: str = os.getenv("RECIPIENT_EMAIL", "auditrecip3@test.com")
    RECIPIENT_PASSWORD: str = os.getenv("RECIPIENT_PASSWORD", "Test@12345")

    # Parallel execution
    PARALLEL_WORKERS: int = int(os.getenv("PARALLEL_WORKERS", "4"))


config = Config()
