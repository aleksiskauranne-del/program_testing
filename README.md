# Todo List Practical Project

This package contains the complete `swt-todo-list-app` application and its
practical-project test plan, bug reports, API tests, end-to-end tests, and CI
workflow. The upstream application snapshot is pinned to commit
`ca717e0cee48d9495dd538acd39d7ab2ce81cd8f`.

## Requirements

- Docker Desktop with Docker Compose v2 running
- Node.js 20 or newer and npm
- Internet access on first run to download container images and npm packages

## Run the application and tests

Open a terminal in this directory and install the test dependencies:

```powershell
npm ci
npx playwright install chromium
```

Start the application, PostgreSQL, and database migrations:

```powershell
docker compose -f compose.dev.yml up --build -d
```

Wait until `http://localhost:4321/login` and `http://localhost:4322/docs`
respond. Then run the API and browser tests:

```powershell
npm run test:api
npm run test:e2e
```

The CI smoke selection can be run locally with:

```powershell
npm run test:e2e:smoke
```

Stop the development stack when finished:

```powershell
docker compose -f compose.dev.yml down
```

Test accounts and test lists are created with unique names. They are stored in
the development database container; removing the container removes that test
data.

## Project documentation

- [Test plan](./test-plan.md)
- [E2E test instructions](./e2e-tests/README.md)
- [API test instructions](./backend/api-tests/README.md)
- [Bug reports](./bug-reports/)

The backend is a Python/FastAPI service, the frontend is Astro/SolidJS, and
PostgreSQL is started with Docker Compose. Playwright is used for both browser
and HTTP API tests.
