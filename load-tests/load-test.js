/**
 * ShareBite — k6 Load Test
 *
 * Baseline Load Test:
 *   - 100 virtual users
 *   - Running for 1 minute continuously
 *   - Tests thousands of requests per minute
 *
 * Run:
 *   k6 run load-tests/load-test.js
 *
 * Install k6:
 *   https://k6.io/docs/get-started/installation/
 *   Windows: winget install k6 --source winget
 */

import http from 'k6/http';
import { check, sleep, group } from 'k6';
import { Rate, Trend, Counter } from 'k6/metrics';
import { htmlReport } from 'https://raw.githubusercontent.com/benc-uk/k6-reporter/main/dist/bundle.js';
import { textSummary } from 'https://jslib.k6.io/k6-summary/0.0.1/index.js';

// ── Custom Metrics ────────────────────────────────────────────────────────────
const errorRate       = new Rate('error_rate');
const loginDuration   = new Trend('login_duration');
const foodListDuration= new Trend('food_list_duration');
const apiDuration     = new Trend('api_duration');
const failedRequests  = new Counter('failed_requests');

// ── Configuration ─────────────────────────────────────────────────────────────
const BASE_URL = __ENV.BASE_URL || 'http://localhost:8000/api/v1';

export const options = {
  // Baseline: 100 VUs for 1 minute
  stages: [
    { duration: '10s', target: 20  },   // Ramp up to 20 users
    { duration: '10s', target: 50  },   // Ramp to 50
    { duration: '10s', target: 100 },   // Ramp to 100 (peak)
    { duration: '20s', target: 100 },   // Hold at 100 for 20s
    { duration: '10s', target: 0   },   // Ramp down
  ],

  thresholds: {
    // 95% of requests must complete under 2s
    http_req_duration: ['p(95)<2000'],
    // Error rate must be below 5%
    error_rate: ['rate<0.05'],
    // Login must complete under 3s for 90%
    login_duration: ['p(90)<3000'],
    // Food listing must complete under 2s for 90%
    food_list_duration: ['p(90)<2000'],
  },
};

// ── Test Data ─────────────────────────────────────────────────────────────────
const ADMIN_EMAIL    = 'admin@sharebite.com';
const ADMIN_PASSWORD = 'Admin@123456';
const DONOR_EMAIL    = 'auditdonor3@test.com';
const DONOR_PASSWORD = 'Test@12345';
const RECIP_EMAIL    = 'auditrecip3@test.com';
const RECIP_PASSWORD = 'Test@12345';

const HEADERS = { 'Content-Type': 'application/json' };

// ── Helper: get token ─────────────────────────────────────────────────────────
function getToken(email, password) {
  const res = http.post(
    `${BASE_URL}/auth/login`,
    JSON.stringify({ email, password }),
    { headers: HEADERS, timeout: '10s' }
  );
  if (res.status === 200) {
    return JSON.parse(res.body).access_token;
  }
  return null;
}

// ── Main test scenario ────────────────────────────────────────────────────────
export default function () {
  // Pick a random user type per VU
  const vuType = __VU % 3;

  if (vuType === 0) {
    // ── Public user browsing ──────────────────────────────────────────────────
    group('Public Food Browse', () => {
      const start = Date.now();
      const res = http.get(`${BASE_URL}/food/donations?page=1&page_size=10`, {
        headers: HEADERS, timeout: '10s'
      });
      foodListDuration.add(Date.now() - start);
      const ok = check(res, {
        'food list status 200': r => r.status === 200,
        'food list has items':  r => r.body.includes('items'),
        'response time < 2s':   r => r.timings.duration < 2000,
      });
      errorRate.add(!ok);
      if (!ok) failedRequests.add(1);
    });

    group('Public Categories', () => {
      const res = http.get(`${BASE_URL}/food/categories`, {
        headers: HEADERS, timeout: '10s'
      });
      check(res, {
        'categories 200': r => r.status === 200,
      });
    });

    group('Public Health Check', () => {
      const res = http.get(`http://localhost:8000/health`, { timeout: '5s' });
      check(res, { 'health 200': r => r.status === 200 });
    });

  } else if (vuType === 1) {
    // ── Donor flow ────────────────────────────────────────────────────────────
    group('Donor Login', () => {
      const start = Date.now();
      const res = http.post(
        `${BASE_URL}/auth/login`,
        JSON.stringify({ email: DONOR_EMAIL, password: DONOR_PASSWORD }),
        { headers: HEADERS, timeout: '10s' }
      );
      loginDuration.add(Date.now() - start);
      const ok = check(res, {
        'donor login 200':     r => r.status === 200,
        'donor has token':     r => r.body.includes('access_token'),
        'login time < 3s':     r => r.timings.duration < 3000,
      });
      errorRate.add(!ok);

      if (res.status === 200) {
        const token = JSON.parse(res.body).access_token;
        const authHeaders = { ...HEADERS, Authorization: `Bearer ${token}` };

        group('Donor My Donations', () => {
          const r2 = http.get(`${BASE_URL}/food/donations/my`, {
            headers: authHeaders, timeout: '10s'
          });
          check(r2, { 'my donations 200': r => r.status === 200 });
        });

        group('Donor Incoming Requests', () => {
          const r3 = http.get(`${BASE_URL}/requests/incoming`, {
            headers: authHeaders, timeout: '10s'
          });
          check(r3, { 'incoming requests 200': r => r.status === 200 });
        });
      }
    });

  } else {
    // ── Recipient flow ────────────────────────────────────────────────────────
    group('Recipient Login', () => {
      const start = Date.now();
      const res = http.post(
        `${BASE_URL}/auth/login`,
        JSON.stringify({ email: RECIP_EMAIL, password: RECIP_PASSWORD }),
        { headers: HEADERS, timeout: '10s' }
      );
      loginDuration.add(Date.now() - start);
      const ok = check(res, {
        'recipient login 200': r => r.status === 200,
      });
      errorRate.add(!ok);

      if (res.status === 200) {
        const token = JSON.parse(res.body).access_token;
        const authHeaders = { ...HEADERS, Authorization: `Bearer ${token}` };

        group('Recommendations', () => {
          const r2 = http.get(`${BASE_URL}/recommendations/?top_n=5`, {
            headers: authHeaders, timeout: '15s'
          });
          check(r2, { 'recommendations 200': r => r.status === 200 });
          apiDuration.add(r2.timings.duration);
        });

        group('My Requests', () => {
          const r3 = http.get(`${BASE_URL}/requests/my`, {
            headers: authHeaders, timeout: '10s'
          });
          check(r3, { 'my requests 200': r => r.status === 200 });
        });

        group('Notifications', () => {
          const r4 = http.get(`${BASE_URL}/notifications/`, {
            headers: authHeaders, timeout: '10s'
          });
          check(r4, { 'notifications 200': r => r.status === 200 });
        });
      }
    });
  }

  // Small think time between iterations
  sleep(0.5 + Math.random());
}

// ── Admin scenario (1 in 10 VUs) ─────────────────────────────────────────────
export function adminScenario() {
  const token = getToken(ADMIN_EMAIL, ADMIN_PASSWORD);
  if (!token) return;
  const authHeaders = { ...HEADERS, Authorization: `Bearer ${token}` };

  group('Admin Stats', () => {
    const res = http.get(`${BASE_URL}/admin/stats`, { headers: authHeaders, timeout: '10s' });
    check(res, { 'admin stats 200': r => r.status === 200 });
  });

  group('Admin Users', () => {
    const res = http.get(`${BASE_URL}/admin/users?page=1&page_size=10`, { headers: authHeaders, timeout: '10s' });
    check(res, { 'admin users 200': r => r.status === 200 });
  });

  sleep(1);
}

// ── Summary Report ────────────────────────────────────────────────────────────
export function handleSummary(data) {
  const fs = require('k6/x/file');

  const summary = {
    'load-tests/reports/load-test-summary.json': JSON.stringify(data, null, 2),
    'load-tests/reports/load-test-report.html':  htmlReport(data),
    stdout: textSummary(data, { indent: ' ', enableColors: true }),
  };
  return summary;
}
