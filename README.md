# Service Usage Dashboard

## Dataset investigation and handling plan

241 rows span October 1–30, 2026 across four regions. All seven keys are present. Dates are valid calendar days and request and error counts are valid. No missing calendar days.

- Drop one exact duplicate for payments-api on October 12, leaving 240 observations.
- Lowercase service names. October 19 has both payments-api and Payments-API (588,035 requests), and no web-gateway observation. Retain both distinct observations under payments, flag the ambiguity and never infer a replacement service. Attribution and completeness need source confirmation.
- Exclude null p95_ms from latency only (media-resize October 5 and auth-api October 15).
- Exclude the unexplained negative search cost of −$130.28 on October 9 from known spend. It could be a credit. Preserve other fields.
- Retain search spikes. October 30 has 9,911 errors on 276,439 requests and 1,389 ms p95. No evidence establishes a cause.

## Running locally

Use macOS or Linux with Bash, Python 3.12 with venv, Node 22.12+ and npm. Free ports 8000 and 5173. Run `./run.sh` from this directory. The first run needs PyPI and npm access. It creates .venv, installs backend requirements and runs npm ci in frontend. Open http://127.0.0.1:5173 and use Ctrl+C to stop both servers. After changing Python dependencies, touch backend/requirements.txt to trigger installation.

## How it works

The dashboard explores request volume, error rates and cost by service and inclusive calendar range. React and TypeScript render a Recharts trend, ranked service table and peak observations using Tailwind and CSS. frontend/src/api.ts sends one cancellable request per selection. Vite proxies /api locally. Django REST Framework validates filters in backend/api.py. dataset.py reads the local JSON file per request and metrics.py aggregates the selected rows in memory. No database or migrations are needed.

## Read-only API

Try http://127.0.0.1:8000/api/dashboard/?service=search&start=2026-10-01&end=2026-10-30

All routes accept optional service (canonical lowercase name), start and end (YYYY-MM-DD, no time zone conversion). Each parameter may occur once. Invalid filters return 400, unsupported writes 405 and dataset failures 503. An empty selection returns empty lists, zero counts and null unavailable metrics.

| GET path | JSON result |
| --- | --- |
| /api/dashboard/ | summary, daily, services (metrics), insights, unfiltered names and first/last dates |
| /api/summary/ | Combined metrics |
| /api/services/ | Sorted service names in selection |
| /api/daily/ | Metrics by observed date |
| /api/metrics/ | Metrics by service, highest requests first |

Requests and errors are sums. Rate is 100 × total errors / total requests, null with zero requests. Known cost sums nonnegative USD values using decimal arithmetic, null if none. Peak p95 is the maximum reported p95_ms, not a pooled percentile. missing_cost and missing_latency count omitted readings. Health uses illustrative thresholds without supplied SLOs. Below 1% is healthy, 1% to under 2% is watch and 2% or more is critical. Insights select the busiest day and highest individual observation error rate within the filters.

## Verification

After installation run `(cd backend && ../.venv/bin/python -m pytest -q)`, `(cd frontend && npm test)` and `(cd frontend && npm run build)`. The production assets land in frontend/dist.

## Limits and next step

This is a local, unauthenticated assessment. Both development servers bind to loopback. Debug is off, hosts are restricted, and no cross-origin API access is enabled. The local secret rotates on restart unless DJANGO_SECRET_KEY is set. Before deployment use a stable managed secret, authenticated HTTPS reverse proxy, production Django server and static hosting. The reader caps input at 2 MB and rejects invalid records outside the documented exceptions. For larger feeds I would add a validated indexed import with an audit trail for disputed records.
