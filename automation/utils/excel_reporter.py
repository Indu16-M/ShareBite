"""
Excel report generator for ShareBite test execution results.
Generates Automation_Test_Report.xlsx with 6 sheets.
"""
import os
import json
from datetime import datetime

try:
    import openpyxl
    from openpyxl.styles import (
        PatternFill, Font, Alignment, Border, Side
    )
    from openpyxl.utils import get_column_letter
    OPENPYXL_AVAILABLE = True
except ImportError:
    OPENPYXL_AVAILABLE = False

from automation.config.settings import config


def _apply_header_style(ws, row: int, columns: list):
    """Apply green header styling to a worksheet row."""
    green_fill = PatternFill(start_color="168B52", end_color="168B52", fill_type="solid")
    white_font = Font(color="FFFFFF", bold=True, size=11)
    for col_idx, header in enumerate(columns, 1):
        cell = ws.cell(row=row, column=col_idx, value=header)
        cell.fill = green_fill
        cell.font = white_font
        cell.alignment = Alignment(horizontal="center", vertical="center")
        ws.column_dimensions[get_column_letter(col_idx)].width = max(len(str(header)) + 4, 15)


def _status_fill(status: str) -> PatternFill:
    colors = {
        "PASSED":  "E9F7EF",
        "FAILED":  "FDEDEC",
        "SKIPPED": "FEF9E7",
        "BLOCKED": "EBF5FB",
    }
    color = colors.get(status, "FFFFFF")
    return PatternFill(start_color=color, end_color=color, fill_type="solid")


def generate_excel_reports(json_path: str, output_dir: str):
    """Generate all Excel reports from execution-results.json."""
    if not OPENPYXL_AVAILABLE:
        print("openpyxl not installed — skipping Excel report. Run: pip install openpyxl")
        return

    # Load results
    if not os.path.exists(json_path):
        print(f"Results file not found: {json_path}")
        return

    with open(json_path) as f:
        data = json.load(f)

    results = data.get("results", [])
    passed  = [r for r in results if r["status"] == "PASSED"]
    failed  = [r for r in results if r["status"] == "FAILED"]
    skipped = [r for r in results if r["status"] == "SKIPPED"]
    total   = len(results)
    rate    = data.get("pass_rate", 0)

    os.makedirs(output_dir, exist_ok=True)

    _write_full_report(results, passed, failed, skipped, data, output_dir)
    _write_filtered_report(failed, "Failed_Test_Cases.xlsx", output_dir)
    _write_filtered_report(passed, "Passed_Test_Cases.xlsx", output_dir)
    _write_summary_report(data, output_dir)

    print(f"Excel reports generated in: {output_dir}")


def _write_full_report(results, passed, failed, skipped, data, output_dir):
    wb = openpyxl.Workbook()

    # Sheet 1: All executed tests
    ws1 = wb.active
    ws1.title = "Executed Test Cases"
    headers = ["Test ID", "Module", "Test Name", "Status", "Execution Time (s)", "Priority"]
    _apply_header_style(ws1, 1, headers)
    for i, r in enumerate(results, 2):
        row_data = [
            r.get("test_id", ""),
            r.get("module", ""),
            r.get("name", ""),
            r.get("status", ""),
            round(r.get("duration", 0), 2),
            "High" if "AUTH" in r.get("test_id", "") or "DASH" in r.get("test_id", "") else "Medium",
        ]
        for col_idx, val in enumerate(row_data, 1):
            cell = ws1.cell(row=i, column=col_idx, value=val)
            if col_idx == 4:
                cell.fill = _status_fill(r.get("status", ""))

    # Sheet 2: Passed
    ws2 = wb.create_sheet("Passed Tests")
    _apply_header_style(ws2, 1, ["Test ID", "Module", "Test Name", "Execution Time (s)"])
    for i, r in enumerate(passed, 2):
        ws2.append([r.get("test_id"), r.get("module"), r.get("name"), round(r.get("duration", 0), 2)])

    # Sheet 3: Failed
    ws3 = wb.create_sheet("Failed Tests")
    _apply_header_style(ws3, 1, ["Test ID", "Module", "Test Name", "Failure Reason"])
    for i, r in enumerate(failed, 2):
        ws3.append([
            r.get("test_id"), r.get("module"), r.get("name"),
            str(r.get("error", ""))[:200],
        ])

    # Sheet 4: Skipped
    ws4 = wb.create_sheet("Skipped Tests")
    _apply_header_style(ws4, 1, ["Test ID", "Module", "Test Name"])
    for r in skipped:
        ws4.append([r.get("test_id"), r.get("module"), r.get("name")])

    # Sheet 5: Execution Metrics
    ws5 = wb.create_sheet("Execution Metrics")
    _apply_header_style(ws5, 1, ["Metric", "Value"])
    metrics = [
        ("Execution Date",     data.get("execution_date", "")),
        ("Base URL",           data.get("base_url", "")),
        ("Total Tests",        len(data.get("results", []))),
        ("Passed",             len(passed)),
        ("Failed",             len(failed)),
        ("Skipped",            len(skipped)),
        ("Pass Rate (%)",      data.get("pass_rate", 0)),
        ("Framework",          "Selenium WebDriver + pytest"),
        ("Browser",            "Chrome (Headless)"),
        ("Pattern",            "Page Object Model"),
    ]
    for row_data in metrics:
        ws5.append(list(row_data))

    # Sheet 6: Defect Summary
    ws6 = wb.create_sheet("Defect Summary")
    _apply_header_style(ws6, 1, ["Defect ID", "Test ID", "Module", "Description", "Severity", "Status"])
    for i, r in enumerate(failed, 1):
        ws6.append([
            f"DEF_{i:03d}", r.get("test_id"), r.get("module"),
            str(r.get("error", "No details"))[:100],
            "Medium", "Open",
        ])

    path = os.path.join(output_dir, "Automation_Test_Report.xlsx")
    wb.save(path)
    print(f"Full report: {path}")


def _write_filtered_report(results, filename, output_dir):
    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = filename.replace(".xlsx", "")
    _apply_header_style(ws, 1, ["Test ID", "Module", "Test Name", "Status", "Execution Time (s)"])
    for r in results:
        ws.append([
            r.get("test_id"), r.get("module"), r.get("name"),
            r.get("status"), round(r.get("duration", 0), 2),
        ])
    wb.save(os.path.join(output_dir, filename))


def _write_summary_report(data, output_dir):
    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = "Summary"
    results = data.get("results", [])
    passed  = sum(1 for r in results if r["status"] == "PASSED")
    failed  = sum(1 for r in results if r["status"] == "FAILED")
    skipped = sum(1 for r in results if r["status"] == "SKIPPED")
    total   = len(results)

    _apply_header_style(ws, 1, ["Summary Report — ShareBite Automation"])
    ws.merge_cells("A1:F1")
    rows = [
        ["Metric", "Value", "", "Module", "Total", "Passed"],
        ["Total Tests", total, "", "", "", ""],
        ["Passed", passed, "", "", "", ""],
        ["Failed", failed, "", "", "", ""],
        ["Skipped", skipped, "", "", "", ""],
        ["Pass Rate", f"{data.get('pass_rate', 0)}%", "", "", "", ""],
        ["Execution Date", data.get("execution_date", ""), "", "", "", ""],
    ]
    for row in rows:
        ws.append(row)
    wb.save(os.path.join(output_dir, "Summary_Report.xlsx"))
