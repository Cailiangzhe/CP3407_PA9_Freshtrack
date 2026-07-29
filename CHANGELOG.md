# FreshTrack Changelog

This changelog records the user-story increments and release-quality work delivered during the three project iterations. Dates refer to the team delivery sequence documented in GitHub rather than a public software release service.

## 1.0.0 - Final Iteration 3 Release

### Delivered

- US12 dashboard summaries for pantry quantity, near-expiry food, and outcomes.
- US13 smart shopping suggestions based on low stock and missing recipe ingredients.
- US14 responsive desktop and mobile layouts.
- US15 protected admin support view and MySQL-backed demonstration support.
- Flask API, SQLAlchemy repositories, session authentication, role checks, and account-owned data.
- TheMealDB recipe enrichment with safe failure handling and fifteen local fallback recipes.

### Quality and Operations

- 82 JavaScript tests and 43 Python tests covering US01-US15.
- Stateful acceptance workflows, security tests, mock tests, and responsive-interface checks.
- GitHub Actions quality checks for every push and pull request.
- Docker Compose deployment with Gunicorn, MySQL 8.4, health checks, and persistent storage.
- Production configuration checks for secrets, cookies, public file access, and safe errors.

### Documentation

- Architectural, class, database, sequence, and interface designs.
- Testing strategy and user-story acceptance traceability.
- Delivered-solution, deployment, development-tool, and engineering-process evidence.
- Final technical report and rubric evidence index.

## 0.2.0 - Iteration 2

### Delivered

- US07 edit and delete food records.
- US08 seven-day use-soon list.
- US09 private shopping list.
- US10 pantry-based recipe suggestions.
- US11 food-outcome recording.

### Quality

- Test-first Iteration 2 specifications.
- Mock authentication tests for success, failure, sessions, and repository errors.
- Backlog adjustment based on Iteration 1 delivery evidence.

## 0.1.0 - Iteration 1

### Delivered

- US01 account registration.
- US02 login and logout.
- US03 private pantry ownership.
- US04 food entry and validation.
- US05 pantry list and search.
- US06 expiry-risk labels and visible risk guidance.

### Project Foundation

- Separate authentication and pantry pages.
- Modular CSS and JavaScript responsibilities.
- GitHub Issues, project board states, estimates, and burn-down tracking.

## Deferred Scope

The following stories remain visible but are not represented as delivered:

- US16 shared household mode.
- US17 external email or push reminders.

Deferring these stories kept the submitted release within the planned scope and protected the accepted US01-US15 workflows from late changes.
