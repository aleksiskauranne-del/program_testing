# Test Plan — Todo List Application

## Purpose and scope

Verify the `swt-todo-list-app` user-facing workflows and the REST API using the
application's real frontend, FastAPI backend, and PostgreSQL database.

### In scope

- Register, log in, reject invalid credentials, and log out.
- Create, edit, view, clone, and delete todo lists.
- Create, edit, complete, and delete todo items.
- Share a list with another registered user and open it as that user.
- Check core list and item API operations, authentication boundaries, and
  cross-list authorization.
- Run a tagged E2E smoke selection on pushes and pull requests; run the full
  E2E suite nightly and on manual workflow dispatch.

### Out of scope

This project is a practical test exercise, not a production-readiness
certification. If the application were used in production, testing should also
cover:

- Load, stress, soak, and concurrency behavior, including websocket fan-out.
- Supported browsers, mobile layouts, accessibility, and visual regressions.
- Security testing beyond the targeted authorization regressions in this
  package, including threat modeling and independent penetration testing.
- Database backup/restore, migration rollback, disaster recovery, and data
  retention.
- Network failures, service restarts, degraded dependencies, and recovery.
- Privacy, operational monitoring, and production deployment configuration.

Potential improvements to this test suite include browser/device coverage,
test-data reset fixtures, mutation testing, network fault injection, a formal
accessibility audit, and broader API boundary and performance coverage.

## Test approach

- **End-to-end:** Playwright with TypeScript against the real UI at
  `http://localhost:4321`.
- **API:** Playwright `APIRequestContext` with TypeScript against the real
  FastAPI service at `http://localhost:4322`.
- **Non-functional check:** The frontend production build (`astro check` and
  `astro build`) runs in CI.
- **Environment:** Docker Compose starts PostgreSQL, applies migrations, and
  starts the backend and development frontend. Tests create unique accounts
  and data instead of relying on seeded credentials or fixed database IDs.

### User-story coverage

| User story | Automated coverage |
|---|---|
| Register an account | E2E registration test and API registration |
| Log in and out | E2E valid/invalid login and logout |
| Create a todo list | E2E and API |
| Edit and delete a todo list | E2E and API |
| Create, edit, complete, and delete a todo item | E2E and API |
| Clone a todo list | E2E; API verifies the cloned owner identity |
| Share a list with another user | E2E and API |
| View a shared list as its recipient | E2E |
| Reject access to private/cross-list resources | API regression tests |

## Schedule

1. **Environment and exploration:** Start a clean Compose stack; explore the
   listed user workflows and record reproducible defects.
2. **Test design:** Review requirements, define positive and negative cases,
   and map stories to test files.
3. **Automation:** Implement and run the API regressions and E2E stories.
4. **CI verification:** Build the frontend, run API tests, run smoke E2E tests
   for pushes/PRs, and run all E2E tests nightly.
5. **Packaging:** Extract the ZIP into a new directory, follow this README,
   and verify all services and test commands there.

## Entry and exit criteria

Start from the included source tree with Docker Compose available. A test run
is complete when the frontend build, API suite, and applicable E2E suite
finish; any failure must be investigated as either a verified application
defect or a test/environment issue. Do not treat skipped tests, unreachable
services, or permissive status-code assertions as passing evidence.
