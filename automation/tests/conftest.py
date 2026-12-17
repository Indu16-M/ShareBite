"""
Pytest fixtures for ShareBite Selenium automation.
"""
import pytest
import os
import json
import time
from datetime import datetime
from automation.utils.driver_factory import create_driver
from automation.utils.screenshot import take_screenshot
from automation.config.settings import config
from automation.utils.logger import setup_logger

logger = setup_logger()

# Track results for reporting
_results = []


@pytest.fixture(scope="session")
def base_url():
    return config.BASE_URL.rstrip("/")


@pytest.fixture(scope="function")
def driver():
    drv = create_driver()
    yield drv
    drv.quit()


@pytest.fixture(scope="function")
def logged_in_admin(driver, base_url):
    from automation.pages.login_page import LoginPage
    page = LoginPage(driver)
    page.open()
    page.login(config.ADMIN_EMAIL, config.ADMIN_PASSWORD)
    time.sleep(2)
    yield driver


@pytest.fixture(scope="function")
def logged_in_donor(driver, base_url):
    from automation.pages.login_page import LoginPage
    page = LoginPage(driver)
    page.open()
    page.login(config.DONOR_EMAIL, config.DONOR_PASSWORD)
    time.sleep(2)
    yield driver


@pytest.fixture(scope="function")
def logged_in_recipient(driver, base_url):
    from automation.pages.login_page import LoginPage
    page = LoginPage(driver)
    page.open()
    page.login(config.RECIPIENT_EMAIL, config.RECIPIENT_PASSWORD)
    time.sleep(2)
    yield driver


@pytest.hookimpl(tryfirst=True, hookwrapper=True)
def pytest_runtest_makereport(item, call):
    outcome = yield
    rep = outcome.get_result()
    setattr(item, f"rep_{rep.when}", rep)

    if rep.when == "call":
        status = "PASSED" if rep.passed else ("FAILED" if rep.failed else "SKIPPED")
        _results.append({
            "test_id": item.nodeid.split("::")[-1],
            "module": item.nodeid.split("::")[0].replace("automation/tests/", "").replace(".py", ""),
            "name": item.name,
            "status": status,
            "duration": rep.duration,
            "error": str(rep.longrepr) if rep.failed else "",
        })

        # Screenshot on failure
        if rep.failed:
            driver_fixture = item.funcargs.get("driver") or item.funcargs.get("logged_in_admin") or \
                             item.funcargs.get("logged_in_donor") or item.funcargs.get("logged_in_recipient")
            if driver_fixture:
                take_screenshot(driver_fixture, f"FAIL_{item.name}")


def pytest_sessionfinish(session, exitstatus):
    """Save results JSON after all tests complete."""
    os.makedirs(config.REPORT_DIR, exist_ok=True)
    result_path = os.path.join(config.REPORT_DIR, "JSON", "execution-results.json")
    os.makedirs(os.path.dirname(result_path), exist_ok=True)

    passed  = sum(1 for r in _results if r["status"] == "PASSED")
    failed  = sum(1 for r in _results if r["status"] == "FAILED")
    skipped = sum(1 for r in _results if r["status"] == "SKIPPED")
    total   = len(_results)
    rate    = round(passed / total * 100, 1) if total else 0

    summary = {
        "execution_date": datetime.now().isoformat(),
        "base_url": config.BASE_URL,
        "total": total,
        "passed": passed,
        "failed": failed,
        "skipped": skipped,
        "pass_rate": rate,
        "results": _results,
    }

    with open(result_path, "w") as f:
        json.dump(summary, f, indent=2)

    logger.info(f"\n{'='*50}")
    logger.info(f"TEST EXECUTION COMPLETE")
    logger.info(f"Total: {total} | Passed: {passed} | Failed: {failed} | Skipped: {skipped}")
    logger.info(f"Pass Rate: {rate}%")
    logger.info(f"{'='*50}\n")
