# Build a Production-Quality Service Usage Dashboard

Read `AGENTS.md` completely before doing anything. Follow all instructions in it.

I need you to build a complete full-stack application for the supplied service usage assessment.

## Technology
- Python 3.12
- Django REST Framework
- React + TypeScript + Vite
- Tailwind CSS
- Recharts
- Pytest / pytest-django
- Vitest for frontend tests

## Phase 1: Dataset Investigation
First inspect `service-usage.json`.

Understand its schema, metrics, date fields, service names, and data quality.

Identify actual issues such as:
- Missing or null values.
- Duplicate records.
- Invalid dates.
- Incorrect numeric values.
- Inconsistent service names.
- Unusual usage or error values.

Do not invent data or assumptions.

Write your findings and proposed handling decisions before implementation.

## Phase 2: Architecture
Create a clean backend/frontend structure.

Separate:
- Dataset loading.
- Data validation and normalization.
- KPI calculations.
- API endpoints.
- Frontend components.
- API client and TypeScript types.

Avoid unnecessary complexity.

## Phase 3: Backend
Implement Django REST Framework APIs.

Required functionality:
- Overall dashboard summary.
- Service list.
- Usage time series.
- Service-level metrics.
- Service filtering.
- Date range filtering.

Use appropriate serializers, validation, error handling, and HTTP status codes.

Ensure all metrics are calculated from actual dataset values.

## Phase 4: Frontend
Create a polished operations dashboard.

Design should be clean, modern, professional, and suitable for an operations team.

Include:
1. Three meaningful KPI cards.
2. Daily usage trend chart.
3. Service-wise performance table.
4. Service dropdown filter.
5. Date range filter.
6. Service health indicators.
7. Automatically generated operational insights if supported by the data.
8. Loading, empty, and error states.

All filters must update the dashboard consistently.

Do not use hardcoded dashboard metrics.

## Phase 5: Security and Reliability
Follow the security and bug-prevention rules in AGENTS.md.

Pay particular attention to:
- Input validation.
- Safe JSON parsing.
- Secret management.
- CORS restrictions.
- Django security settings.
- Safe frontend rendering.
- Error handling.
- Timezone handling.
- Division-by-zero protection.
- Invalid and missing data.
- Race conditions in frontend API requests.

Do not disable security protections just to make the application work.

## Phase 6: Testing
Write tests for:
- KPI calculations.
- Error-rate calculations.
- Missing values.
- Duplicate records where applicable.
- Date range filtering.
- Service filtering.
- API response validation.
- Invalid query parameters.
- Automatic insights if implemented.

Run the tests and fix failures.

## Phase 7: One-command Execution
Create a root-level `run.sh`.

I should be able to start the complete application using:

`./run.sh`

The script should start both the Django backend and React frontend and handle shutdown cleanly.

Document any platform-specific prerequisites.

## Phase 8: Final Verification
Before finishing:

- Start the backend.
- Start the frontend.
- Verify API responses.
- Verify service filtering.
- Verify date filtering.
- Verify KPI calculations.
- Run backend tests.
- Run frontend tests.
- Run the production frontend build.
- Fix discovered bugs.

Do not claim anything was tested unless you actually tested it.

## Phase 9: Documentation
Create a comprehensive README.md containing:

- Project overview.
- Features.
- Architecture.
- Installation instructions.
- One-command startup.
- API documentation.
- KPI calculation definitions.
- Actual data-quality issues discovered.
- Data-cleaning decisions.
- Testing instructions.
- Known limitations.
- One improvement you would make with more time.

## Important Instructions
- Do not stop after planning; implement the complete application.
- Do not use fake or fabricated data.
- Do not overengineer.
- Keep the code readable and maintainable.
- Prioritize a working application over unnecessary animations.
- Do not publish to GitHub or overwrite existing repository content without my approval.

At the end, provide a concise implementation report and list all remaining issues.

Start by inspecting the repository and dataset, then propose a short plan and proceed with implementation.