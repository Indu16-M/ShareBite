"""
Master test runner — runs all Selenium tests and generates all reports.
Usage:
    python automation/run_tests.py
    python automation/run_tests.py --local          # run against localhost
    python automation/run_tests.py --verify-only    # only verify deployment
"""
import os
import sys
import subprocess
import argparse
import json
from datetime import datetime
from pathlib import Path

BASE_DIR = Path(__file__).parent.parent
REPORT_DIR = BASE_DIR / "automation" / "reports"
JSON_PATH  = REPORT_DIR / "JSON" / "execution-results.json"


def parse_args():
    parser = argparse.ArgumentParser(description="ShareBite Selenium Test Runner")
    parser.add_argument("--local",        action="store_true", help="Run against localhost:5173")
    parser.add_argument("--verify-only",  action="store_true", help="Only verify deployment")
    parser.add_argument("--no-headless",  action="store_true", help="Run with visible browser")
    parser.add_argument("--workers",      type=int, default=1,  help="Parallel workers")
    parser.add_argument("--base-url",     type=str,             help="Override BASE_URL")
    return parser.parse_args()


def main():
    args = parse_args()

    # Set environment variables
    if args.local:
        os.environ["BASE_URL"] = "http://localhost:5173"
    if args.base_url:
        os.environ["BASE_URL"] = args.base_url
    if args.no_headless:
        os.environ["HEADLESS"] = "false"

    base_url = os.environ.get("BASE_URL", "https://indu16-m.github.io/ShareBite/")
    print(f"\n{'='*60}")
    print(f"ShareBite Automation Framework")
    print(f"{'='*60}")
    print(f"Target URL : {base_url}")
    print(f"Headless   : {os.environ.get('HEADLESS','true')}")
    print(f"Workers    : {args.workers}")
    print(f"Started    : {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print(f"{'='*60}\n")

    # Step 1: Verify deployment
    print("STEP 1: Verifying deployment...")
    sys.path.insert(0, str(BASE_DIR))
    from automation.utils.deployment_verifier import verify_deployment
    if not verify_deployment(base_url, max_retries=5, delay=10):
        print("❌ Deployment verification failed. Aborting tests.")
        sys.exit(1)
    print("✅ Deployment verified.\n")

    if args.verify_only:
        print("Verify-only mode — stopping here.")
        sys.exit(0)

    # Step 2: Run pytest
    print("STEP 2: Running Selenium test suite...")
    test_path = str(BASE_DIR / "automation" / "tests")
    report_html = str(REPORT_DIR / "HTML" / "execution-report.html")
    os.makedirs(str(REPORT_DIR / "HTML"), exist_ok=True)
    os.makedirs(str(REPORT_DIR / "JSON"), exist_ok=True)
    os.makedirs(str(REPORT_DIR / "Screenshots"), exist_ok=True)

    cmd = [
        sys.executable, "-m", "pytest",
        test_path,
        "-v",
        "--tb=short",
        f"--html={report_html}",
        "--self-contained-html",
        f"--rootdir={BASE_DIR}",
    ]
    if args.workers > 1:
        cmd += [f"-n={args.workers}"]

    result = subprocess.run(cmd, cwd=str(BASE_DIR))

    # Step 3: Generate Excel reports
    print("\nSTEP 3: Generating Excel reports...")
    try:
        from automation.utils.excel_reporter import generate_excel_reports
        generate_excel_reports(str(JSON_PATH), str(REPORT_DIR / "Excel"))
    except Exception as e:
        print(f"  Warning: Excel generation failed: {e}")

    # Step 4: Generate HTML report
    print("\nSTEP 4: Generating HTML dashboard...")
    try:
        from automation.utils.html_reporter import generate_html_report
        generate_html_report(str(JSON_PATH), str(REPORT_DIR / "HTML"))
    except Exception as e:
        print(f"  Warning: HTML generation failed: {e}")

    # Step 5: Generate summary
    print("\nSTEP 5: Generating summary...")
    try:
        from automation.utils.summary_generator import generate_summary
        generate_summary(str(JSON_PATH), str(REPORT_DIR))
    except Exception as e:
        print(f"  Warning: Summary generation failed: {e}")

    # Step 6: Print final result
    if os.path.exists(str(JSON_PATH)):
        with open(str(JSON_PATH)) as f:
            data = json.load(f)
        rate = data.get("pass_rate", 0)
        total = data.get("total", 0)
        passed = data.get("passed", 0)
        failed = data.get("failed", 0)
        print(f"\n{'='*60}")
        print(f"EXECUTION COMPLETE")
        print(f"{'='*60}")
        print(f"Total  : {total}")
        print(f"Passed : {passed}")
        print(f"Failed : {failed}")
        print(f"Rate   : {rate}%")
        print(f"Reports: {REPORT_DIR}")
        print(f"{'='*60}\n")

        # Fail if critical failure rate > 5%
        if failed > 0 and (failed / total) > 0.05:
            print("❌ More than 5% tests failed — marking as FAILED")
            sys.exit(1)
    else:
        print("No results file found.")

    sys.exit(result.returncode)


if __name__ == "__main__":
    main()
