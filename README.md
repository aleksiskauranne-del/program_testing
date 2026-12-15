# End-to-end tests

The Playwright tests exercise registration, login/logout, list and task
management, cloning, sharing, and shared-list access through the real browser
interface.

## Prerequisites

- Node.js 20 or newer
- Docker Desktop and Docker Compose v2

## Run locally

From the project root:

```powershell
npm ci
npx playwright install chromium
docker compose -f compose.dev.yml up --build -d
```

Wait for `http://localhost:4321/login` and then run the full suite:

```powershell
npm run test:e2e
```

Run only the CI smoke selection:

```powershell
npm run test:e2e:smoke
```

For a visible browser, use:

```powershell
npm run test:e2e -- --headed
```

Stop the application with `docker compose -f compose.dev.yml down`.
`E2E_BASE_URL` can override the frontend URL (default
`http://localhost:4321`); API setup uses `API_BASE_URL` (default
`http://localhost:4322`).
