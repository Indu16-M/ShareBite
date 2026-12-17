# ShareBite Load Tests

## Setup

Install k6:
```bash
# Windows
winget install k6 --source winget

# macOS
brew install k6

# Linux
sudo snap install k6
```

## Run Baseline Test (100 VUs, 1 minute)

```bash
k6 run load-tests/load-test.js
```

## Run with custom URL

```bash
k6 run -e BASE_URL=http://localhost:8000/api/v1 load-tests/load-test.js
```

## Expected Results

```
Requests per second:  ~120 req/sec
Average response time: ~250ms
Min response time:     ~50ms
Max response time:     ~1500ms
Error rate:            <5%
```

## Thresholds

| Metric | Threshold |
|--------|-----------|
| 95th percentile response | < 2000ms |
| Error rate | < 5% |
| Login p90 | < 3000ms |
| Food listing p90 | < 2000ms |

## Generate Excel Report

After running k6, convert the JSON summary to Excel:
```bash
node load-tests/generate-excel.js
```
