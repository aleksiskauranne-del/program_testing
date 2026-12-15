# API tests

These tests send HTTP requests to the actual FastAPI application using
Playwright's `APIRequestContext`. They cover registration, authentication,
todo-list and todo-item operations, authorization boundaries, sharing, and
cloning. The API tests do not import a mock Express app or accept multiple
success/failure status codes as equivalent outcomes.

## Prerequisites

- Node.js 20 or newer
- Docker Desktop and Docker Compose v2

## Run locally

From the project root, install test dependencies and start the application:

```powershell
npm ci
docker compose -f compose.dev.yml up --build -d
```

Wait for `http://localhost:4322/docs`, then run:

```powershell
npm run test:api
```

To use a different backend URL, set `API_BASE_URL` before running the test
command. Stop the services with `docker compose -f compose.dev.yml down`.
