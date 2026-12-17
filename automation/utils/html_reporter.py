"""
Professional HTML report generator for ShareBite test execution.
"""
import os
import json
from datetime import datetime
from automation.config.settings import config


def generate_html_report(json_path: str, output_dir: str):
    """Generate HTML execution report from JSON results."""
    if not os.path.exists(json_path):
        print(f"Results not found: {json_path}")
        return

    with open(json_path) as f:
        data = json.load(f)

    results = data.get("results", [])
    passed  = [r for r in results if r["status"] == "PASSED"]
    failed  = [r for r in results if r["status"] == "FAILED"]
    skipped = [r for r in results if r["status"] == "SKIPPED"]
    total   = len(results)
    rate    = data.get("pass_rate", 0)

    # Group by module
    modules: dict = {}
    for r in results:
        mod = r.get("module", "Unknown")
        modules.setdefault(mod, {"passed": 0, "failed": 0, "skipped": 0, "total": 0})
        modules[mod][r["status"].lower()] += 1
        modules[mod]["total"] += 1

    failed_rows = ""
    for r in failed:
        error = str(r.get("error", ""))[:300].replace("<", "&lt;").replace(">", "&gt;")
        failed_rows += f"""
        <tr>
          <td>{r.get('test_id','')}</td>
          <td>{r.get('module','')}</td>
          <td>{r.get('name','')}</td>
          <td><span class="badge fail">FAILED</span></td>
          <td class="error-text">{error}</td>
        </tr>"""

    all_rows = ""
    for r in results:
        status_class = r["status"].lower()
        all_rows += f"""
        <tr>
          <td>{r.get('test_id','')}</td>
          <td>{r.get('module','')}</td>
          <td>{r.get('name','')}</td>
          <td><span class="badge {status_class}">{r['status']}</span></td>
          <td>{round(r.get('duration',0),2)}s</td>
        </tr>"""

    module_rows = ""
    for mod, stats in sorted(modules.items()):
        mod_rate = round(stats["passed"] / stats["total"] * 100, 1) if stats["total"] else 0
        module_rows += f"""
        <tr>
          <td>{mod}</td>
          <td>{stats['total']}</td>
          <td style="color:#168B52">{stats['passed']}</td>
          <td style="color:#e74c3c">{stats['failed']}</td>
          <td>{mod_rate}%</td>
        </tr>"""

    color = "#168B52" if rate >= 95 else ("#f39c12" if rate >= 80 else "#e74c3c")
    verdict = "PASSED ✅" if rate >= 95 else ("WARNING ⚠️" if rate >= 80 else "FAILED ❌")

    html = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>ShareBite — Selenium Test Execution Report</title>
<style>
  *{{box-sizing:border-box;margin:0;padding:0}}
  body{{font-family:'Segoe UI',sans-serif;background:#F6F9F7;color:#202B26}}
  .header{{background:linear-gradient(135deg,#105C39,#168B52);padding:40px;color:white;text-align:center}}
  .header h1{{font-size:2em;margin-bottom:8px}}
  .header p{{opacity:.85;font-size:.95em}}
  .container{{max-width:1200px;margin:0 auto;padding:24px}}
  .summary-cards{{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:16px;margin:24px 0}}
  .card{{background:white;border-radius:12px;padding:20px;text-align:center;box-shadow:0 2px 8px rgba(0,0,0,.08)}}
  .card .value{{font-size:2.2em;font-weight:700;margin-bottom:4px}}
  .card .label{{color:#666;font-size:.85em}}
  .passed{{color:#168B52}} .failed{{color:#e74c3c}} .skipped{{color:#f39c12}}
  .verdict{{background:white;border-radius:12px;padding:24px;margin:16px 0;text-align:center;box-shadow:0 2px 8px rgba(0,0,0,.08)}}
  .verdict .rate{{font-size:3em;font-weight:800;color:{color}}}
  .verdict .text{{font-size:1.2em;color:{color};margin-top:8px}}
  .section{{background:white;border-radius:12px;padding:24px;margin:16px 0;box-shadow:0 2px 8px rgba(0,0,0,.08)}}
  .section h2{{color:#168B52;margin-bottom:16px;font-size:1.1em;border-bottom:2px solid #E9F7EF;padding-bottom:8px}}
  table{{width:100%;border-collapse:collapse;font-size:.88em}}
  th{{background:#168B52;color:white;padding:10px 12px;text-align:left}}
  td{{padding:9px 12px;border-bottom:1px solid #f0f0f0}}
  tr:hover{{background:#f8fdf9}}
  .badge{{padding:3px 10px;border-radius:20px;font-size:.8em;font-weight:600}}
  .badge.passed{{background:#E9F7EF;color:#168B52}}
  .badge.failed{{background:#FDEDEC;color:#e74c3c}}
  .badge.skipped{{background:#FEF9E7;color:#f39c12}}
  .error-text{{color:#c0392b;font-family:monospace;font-size:.8em;max-width:400px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}}
  .meta{{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:24px}}
  .meta-item .label{{color:#888;font-size:.8em;margin-bottom:2px}}
  .meta-item .value{{font-weight:600}}
  .progress-bar{{background:#e0e0e0;border-radius:8px;height:12px;overflow:hidden;margin:8px 0}}
  .progress-fill{{height:100%;border-radius:8px;background:{color};width:{rate}%}}
</style>
</head>
<body>
<div class="header">
  <h1>🌱 ShareBite — Selenium Test Report</h1>
  <p>AI-Driven Food Sharing Platform | Automated E2E Test Execution</p>
  <p style="margin-top:8px;opacity:.7">{data.get('execution_date','')}</p>
</div>
<div class="container">

  <!-- Verdict -->
  <div class="verdict">
    <div class="rate">{rate}%</div>
    <div class="progress-bar"><div class="progress-fill"></div></div>
    <div class="text">{verdict}</div>
    <p style="color:#888;font-size:.85em;margin-top:8px">
      Tested against: <strong>{data.get('base_url','')}</strong>
    </p>
  </div>

  <!-- Summary cards -->
  <div class="summary-cards">
    <div class="card"><div class="value">{total}</div><div class="label">Total Tests</div></div>
    <div class="card"><div class="value passed">{len(passed)}</div><div class="label">Passed</div></div>
    <div class="card"><div class="value failed">{len(failed)}</div><div class="label">Failed</div></div>
    <div class="card"><div class="value skipped">{len(skipped)}</div><div class="label">Skipped</div></div>
    <div class="card"><div class="value" style="color:{color}">{rate}%</div><div class="label">Pass Rate</div></div>
  </div>

  <!-- Meta info -->
  <div class="section">
    <h2>Execution Details</h2>
    <div class="meta">
      <div class="meta-item"><div class="label">Execution Date</div><div class="value">{data.get('execution_date','')}</div></div>
      <div class="meta-item"><div class="label">Base URL</div><div class="value">{data.get('base_url','')}</div></div>
      <div class="meta-item"><div class="label">Browser</div><div class="value">Chrome (Headless)</div></div>
      <div class="meta-item"><div class="label">Framework</div><div class="value">Selenium WebDriver + pytest (Page Object Model)</div></div>
    </div>
  </div>

  <!-- Module summary -->
  <div class="section">
    <h2>Results by Module</h2>
    <table>
      <tr><th>Module</th><th>Total</th><th>Passed</th><th>Failed</th><th>Pass Rate</th></tr>
      {module_rows}
    </table>
  </div>

  <!-- Failed tests -->
  {'<div class="section"><h2>Failed Tests (' + str(len(failed)) + ')</h2><table><tr><th>ID</th><th>Module</th><th>Test Name</th><th>Status</th><th>Error</th></tr>' + failed_rows + '</table></div>' if failed else ''}

  <!-- All results -->
  <div class="section">
    <h2>All Test Results ({total})</h2>
    <table>
      <tr><th>Test ID</th><th>Module</th><th>Test Name</th><th>Status</th><th>Duration</th></tr>
      {all_rows}
    </table>
  </div>

</div>
<div style="text-align:center;padding:20px;color:#888;font-size:.8em">
  ShareBite Automation Report | Generated {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}
</div>
</body>
</html>"""

    os.makedirs(output_dir, exist_ok=True)
    path = os.path.join(output_dir, "execution-report.html")
    with open(path, "w", encoding="utf-8") as f:
        f.write(html)
    print(f"HTML report: {path}")
    return path
