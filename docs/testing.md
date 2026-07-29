# FreshTrack Testing

This page explains how FreshTrack verifies all delivered user stories from US01 through US15. The strategy combines test-driven development, deterministic unit tests, mocked failure tests, Flask integration tests, stateful acceptance workflows, responsive interface checks, and MySQL runtime verification.

## Test Strategy

| Layer | Purpose | Main evidence |
|---|---|---|
| JavaScript unit tests | Verify expiry, search, use-soon, dashboard, recipe, shopping, outcome, and smart-suggestion rules without a browser or database. | `tests/*.test.js` |
| JavaScript mock tests | Verify API request shapes, safe failures, and login behaviour with controlled dependencies. | `api-client.mock.test.js`, `auth-service.mock.test.js` |
| Python service and route tests | Verify validation, sessions, ownership, status codes, repository failures, admin access, and security configuration. | `test_backend_*.py`, `test_security_config.py` |
| Stateful acceptance tests | Exercise complete API journeys across Flask routes, services, sessions, and in-memory repositories. | `test_acceptance_workflows.py` |
| Runtime integration check | Confirm that the configured Flask application can connect to the dedicated MySQL database. | `/api/health` and MySQL Workbench inspection |
| Manual interface acceptance | Verify the implemented desktop and mobile workflows, visual feedback, date pickers, recipe images, and absence of horizontal overflow. | [Interface Design](interface-design.md) and the Week 10 demo plan |

The in-memory repositories used by acceptance tests reproduce the ownership and return shapes of the MySQL repositories. This makes the tests repeatable and prevents test records from changing the team's demonstration database.

## TDD Evidence

FreshTrack uses tests as executable user-story specifications:

1. Write a failing test with the user-story ID and expected behaviour.
2. Implement the smallest production change that satisfies the test.
3. Run the focused test and then the complete regression suite.
4. Refactor only while the full suite remains green.

The Git history contains concrete test-first examples:

- `e9bcd00` added the Iteration 2 automated specifications before the completed workflow implementation.
- `0a8f6fe` added US08 use-soon tests before `92883fe` implemented the use-soon feature.
- `1e13d04` added mock login specifications before the Flask/MySQL authentication foundation was completed.

Test names retain user-story identifiers so a lecturer can connect the specification to the delivered behaviour.

## Acceptance Traceability

| Story | Acceptance expectation | Automated evidence |
|---|---|---|
| US01 | A valid new account is created, the email is normalised, and the password is hashed. | `test_backend_auth.py`, `test_acceptance_workflows.py` |
| US02 | Valid login creates a session; invalid login does not; logout clears it. | `auth-service.mock.test.js`, `test_backend_auth.py`, acceptance workflow |
| US03 | One account cannot list, update, delete, or record outcomes for another account's food. | `pantry-utils.test.js`, backend food/outcome tests, acceptance workflow |
| US04 | Valid food data is accepted; missing fields, invalid numbers, and reversed dates are rejected. | `pantry-utils.test.js`, `test_backend_foods.py`, acceptance workflow |
| US05 | Pantry records display and case-insensitive name/category search returns the expected items. | `pantry-utils.test.js` |
| US06 | Expired, High, Medium, and Low labels match the documented date boundaries. | `pantry-utils.test.js` |
| US07 | An owned record can be edited or deleted without changing its identity or owner. | `pantry-utils.test.js`, `test_backend_foods.py`, acceptance workflow |
| US08 | Only current-user food expiring from today through day seven appears, ordered by expiry. | `pantry-utils.test.js` |
| US09 | Shopping items can be created, listed, completed, and deleted only by their owner. | `shopping-utils.test.js`, `test_backend_shopping.py`, acceptance workflow |
| US10 | Recipe matching reports available and missing ingredients, supports aliases, and falls back safely when TheMealDB fails. | `recipe-utils.test.js` |
| US11 | Supported outcomes are recorded and the related pantry item is removed as one operation. | `outcome-utils.test.js`, `test_backend_outcomes.py`, acceptance workflow |
| US12 | Dashboard totals, seven-day items, empty states, and every supported outcome are calculated correctly. | `dashboard-utils.test.js`, acceptance outcome data |
| US13 | Low-stock and missing recipe ingredients are suggested without duplicating active shopping items. | `smart-shopping-utils.test.js`, acceptance shopping data |
| US14 | Pages declare responsive viewports, tables expose mobile labels, and protected public files remain accessible at narrow widths. | `responsive-layout.test.js`, public-page acceptance workflow, interface screenshots |
| US15 | Normal users receive 403, administrators receive the allowlisted snapshot, and password hashes are excluded. | `admin-page.test.js`, `test_backend_admin.py`, acceptance workflow |

## Test Data Design

| Dataset | Examples | Reason |
|---|---|---|
| Valid user data | Normalised email, strong demo password, user/admin roles | Confirms successful authentication and authorisation paths. |
| Privacy data | Mia and Noah accounts with separate records | Detects ownership leaks across pantry, shopping, and outcomes. |
| Expiry boundaries | Past date, day 0, day 3, day 4, day 7, and day 8 | Verifies every risk and use-soon boundary rather than only typical values. |
| Pantry validation | Missing name, quantity below 1, negative price, invalid date, expiry before purchase | Confirms rejected inputs do not enter persistence. |
| Recipe data | Common foods, uncommon foods, aliases, API success, empty result, and API failure | Verifies useful results and graceful external-service degradation. |
| Failure injection | Repository exception and unavailable database | Confirms safe 503 responses without SQL or credential disclosure. |
| Empty-state data | Account with no pantry, shopping, or outcome records | Confirms first-use screens and zero-value summaries remain usable. |

## Automated Results

Local verification on 28 July 2026:

| Suite | Result |
|---|---:|
| JavaScript unit and mock tests | 82 passed |
| Python unit, integration, security, and acceptance tests | 43 passed |
| Total | 125 passed, 0 failed |

The six stateful acceptance methods contain additional `subTest` checks for approved pages and blocked private files. These checks are reported inside their parent acceptance method rather than inflating the test count.

## Running the Tests

Run every JavaScript test:

```powershell
npm.cmd test
```

Run every Python test:

```powershell
python -m unittest discover -s tests -p "test_*.py"
```

Run only the end-to-end Flask acceptance workflows with detailed names:

```powershell
python -m unittest tests.test_acceptance_workflows -v
```

## Continuous Integration

The workflow in [`.github/workflows/tests.yml`](../.github/workflows/tests.yml) verifies required evidence pages and local Markdown links, then runs both automated suites for every push and every pull request into `main`. It uses a clean Ubuntu environment with Node.js 22 and Python 3.12, installs the pinned backend dependencies, and fails the pull request check when documentation or tests fail.

CI tests use injected repositories and do not require production credentials, a live MySQL service, or an external recipe API key. The real MySQL connection is verified separately through the local `/api/health` runtime check before demonstration.

## Acceptance Completion Rule

A user story is accepted only when its automated checks pass, its user-facing workflow has been demonstrated, its GitHub issue is marked Done, and no unresolved high-severity defect blocks the workflow. US01-US15 meet this rule; US16-US17 remain documented future scope and are not presented as delivered features.
