# FreshTrack Development and Build Tools

FreshTrack combines lightweight browser technology with a Python API, MySQL persistence, automated tests, continuous integration, and a repeatable container deployment. Each tool was selected for a concrete project responsibility.

## Toolchain Overview

| Area | Tool or library | How FreshTrack uses it | Selection reason |
|---|---|---|---|
| Planning and tracking | GitHub Issues and Projects | User stories, tasks, ownership, status, bugs, reviews, and iteration evidence | Keeps planning and implementation history together |
| Version control | Git and GitHub Pull Requests | Purpose-named branches, focused commits, comparison, CI, and merge records | Supports incremental delivery and traceable review |
| Frontend | HTML5, CSS, and modular JavaScript | Accessible page structure, responsive layouts, controllers, API client, and pure utility modules | Small runtime footprint and direct browser support |
| Backend | Flask 3.1.1 | Session authentication, validation, JSON routes, health checks, and allowlisted static serving | Focused framework suitable for a small service-oriented prototype |
| Data access | SQLAlchemy 2.0.51 and PyMySQL 1.2.0 | Parameterised SQL, transactions, connection pooling, and MySQL driver access | Separates repository logic from connection details and reduces SQL injection risk |
| Configuration | python-dotenv 1.2.2 | Loads local environment variables without committing credentials | Keeps machine-specific settings outside source control |
| Database | MySQL 8 / MySQL Workbench | Account-owned relational records, foreign keys, schema inspection, and local development | Matches the project requirement and supports durable multi-table data |
| JavaScript testing | Node.js built-in test runner | Pure logic, DOM contract, API mock, and responsive-layout tests | No browser framework dependency for the current test scope |
| Python testing | `unittest` and `unittest.mock` | Service, route, repository, security, integration, and acceptance tests | Included with Python and supports dependency replacement and mock objects |
| Continuous integration | GitHub Actions | Runs JavaScript and Python suites on pushes and Pull Requests | Gives every branch the same repeatable quality gate |
| Production server | Gunicorn 26.0.0 | Runs Flask with two threaded workers in the container | Replaces the development server with a production WSGI process manager |
| Container build | Docker and Docker Compose | Builds the application, provisions MySQL 8.4, checks health, and retains database storage | Makes the release reproducible without relying on one laptop configuration |
| Diagrams | Mermaid rendered by GitHub | Architecture, class, sequence, database, and workflow source diagrams | Stores editable diagrams beside the implementation and renders them online |
| External data | TheMealDB API | Enriches recipe names, ingredients, instructions, sources, and images | Provides real recipe data without making the core workflow depend on it |

## Application Structure

The project follows separated responsibilities rather than placing all behaviour in one HTML file:

```text
Browser pages
  -> page controllers and pure utility modules
  -> shared API client
  -> Flask route blueprints
  -> service validation and ownership rules
  -> MySQL repositories
  -> SQLAlchemy / PyMySQL
  -> MySQL 8
```

This structure supports SRP by giving pages, API transport, validation, and persistence distinct reasons to change. Shared modules and repository abstractions reduce repeated behaviour in line with DRY.

## Build and Verification Commands

### Native Development

```powershell
python -m pip install -r requirements.txt
npm run test:all
npm.cmd run verify:docs
python run.py
```

The documentation verifier requires no third-party package. It checks the final evidence set and resolves repository-local Markdown links before a change reaches `main`.

The Flask development path uses the local `.env` and MySQL service. Debug mode remains disabled unless deliberately enabled.

### Production-like Container Build

```powershell
Copy-Item .env.example .env
docker compose config --quiet
docker compose up --build -d --wait
docker compose ps
Invoke-RestMethod http://127.0.0.1:8000/api/health
```

The Docker build installs pinned Python dependencies, creates an unprivileged `freshtrack` user, starts Gunicorn, waits for MySQL to become healthy, and exposes only the web port. The [Deployment Guide](deployment.md) contains secret generation, HTTPS cookie, logging, shutdown, and acceptance details.

## Automated Quality Pipeline

```mermaid
flowchart LR
    Source[Branch source]
    Docs[Evidence and local-link check]
    JS[82 JavaScript tests]
    Python[43 Python tests]
    Build[Compose config and image build]
    Health[App and MySQL health checks]
    Delivery[Merge and demonstration]

    Source --> Docs
    Source --> JS
    Source --> Python
    Docs --> Build
    JS --> Build
    Python --> Build
    Build --> Health --> Delivery
```

`npm run test:all` is the single local regression command. `npm run verify:docs` checks final evidence pages and local links. GitHub Actions runs these commands on Ubuntu with Node.js 22 and Python 3.12. The release baseline is 125 passing tests.

## External API Resilience

TheMealDB is an enhancement, not a single point of failure:

- ingredient names are normalised and safely encoded before requests;
- filter responses are followed by detail lookups only for relevant meals;
- failed or empty API responses return safely without breaking the pantry;
- fifteen local fallback recipes keep suggestions available offline;
- aliases support uncommon or varied pantry names such as steak and watermelon.

This choice combines richer real data with deterministic local behaviour for tests and demonstrations.

## Database and Security Tooling

- `backend/schema.sql` is the repeatable source for users, foods, shopping items, and food outcomes.
- Foreign keys apply ownership and cascading cleanup at database level.
- Repositories use parameterised SQL and transactions for reads and writes.
- Passwords are hashed before storage; browser storage contains no account password.
- Flask sessions use `HttpOnly` and `SameSite=Lax`; secure cookies are the production default.
- `.env` is ignored by Git and Docker build context.
- The app exposes only approved pages and browser assets.
- Health checks report service availability without returning credentials or database internals.

## Tool Selection Outcomes

The chosen tools support the same delivery objective from planning to operation:

1. GitHub Issues and Projects make scope and ownership visible.
2. Modular frontend and backend layers keep implementation understandable.
3. MySQL and repositories provide durable private data.
4. Automated tests and CI catch regression before merge.
5. Docker Compose and Gunicorn make the final release reproducible.
6. Markdown and Mermaid keep technical evidence editable and reviewable in GitHub.

The result is a compact toolchain with no unnecessary frontend framework or external API dependency in the critical path.
