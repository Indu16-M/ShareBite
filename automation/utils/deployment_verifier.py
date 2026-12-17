"""
Deployment verification — checks the live GitHub Pages URL before running Selenium.
"""
import time
import requests
import logging
from automation.config.settings import config

logger = logging.getLogger(__name__)


def verify_deployment(url: str = None, max_retries: int = 10, delay: int = 30) -> bool:
    """
    Verify the deployment is live and returns HTTP 200.
    Retries up to max_retries times with delay seconds between attempts.
    """
    target = url or config.BASE_URL
    logger.info(f"Verifying deployment at: {target}")

    for attempt in range(1, max_retries + 1):
        try:
            resp = requests.get(target, timeout=15, allow_redirects=True)
            if resp.status_code == 200:
                logger.info(f"✅ Deployment verified (attempt {attempt}): HTTP {resp.status_code}")
                _check_assets(resp.text)
                return True
            else:
                logger.warning(f"Attempt {attempt}/{max_retries}: HTTP {resp.status_code}")
        except requests.RequestException as e:
            logger.warning(f"Attempt {attempt}/{max_retries}: {e}")

        if attempt < max_retries:
            logger.info(f"Waiting {delay}s before retry...")
            time.sleep(delay)

    logger.error(f"❌ Deployment verification failed after {max_retries} attempts")
    return False


def _check_assets(html: str):
    """Check that the page has basic expected content."""
    checks = [
        ("ShareBite" in html, "Title/brand not found in page"),
        (len(html) > 1000,    "Page content seems too small"),
    ]
    for passed, msg in checks:
        if passed:
            logger.info(f"  ✓ {msg.split(' not')[0] if 'not' in msg else 'Content OK'}")
        else:
            logger.warning(f"  ⚠ {msg}")


if __name__ == "__main__":
    import sys
    logging.basicConfig(level=logging.INFO)
    url = sys.argv[1] if len(sys.argv) > 1 else None
    ok = verify_deployment(url)
    sys.exit(0 if ok else 1)
