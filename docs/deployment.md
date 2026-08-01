# FreshTrack Deployment Guide

FreshTrack supports two deliberate execution modes: a native development/demo mode and a production-like Docker Compose mode. Both use the same Flask application and MySQL schema.

## Deployment Choices

| Mode | Intended use | Web server | Database |
|---|---|---|---|
| Native local | Development, PyCharm, practical demonstration, and debugging | Flask development server with debug disabled by default | Existing local MySQL 8 service |
| Docker Compose | Repeatable release demonstration and deployment validation | Gunicorn with two workers and four threads | Dedicated MySQL 8.4 container and named volume |

The submitted Docker configuration is a repeatable local deployment definition. It does not claim that the application is already hosted at a public cloud URL.

## Native Local Start

Prerequisites:

- Python 3.12 or later
- MySQL 8 with the `freshtrack_cp3407` schema
- a local `.env` created from `.env.example`

Install dependencies and start the application:

```powershell
python -m pip install -r requirements.txt
python run.py
```

Open [http://127.0.0.1:5000](http://127.0.0.1:5000). Confirm database connectivity:

```powershell
Invoke-RestMethod http://127.0.0.1:5000/api/health
```

Expected response:

```json
{
  "database": "connected",
  "status": "ok"
}
```

## Docker Compose Start

Prerequisites:

- Docker Desktop or Docker Engine with Compose v2
- unused host port 8000, or a different `APP_PORT`

Create the private environment file:

```powershell
Copy-Item .env.example .env
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

Replace the placeholder values in `.env`:

- `FLASK_SECRET_KEY` with the generated random value;
- `MYSQL_PASSWORD` with a strong application password;
- `MYSQL_ROOT_PASSWORD` with a different strong database-administration password;
- `SESSION_COOKIE_SECURE=0` for the documented local HTTP demonstration;
- `SESSION_COOKIE_SECURE=1` when the application is served through HTTPS;
- `APP_PORT` only when port 8000 is unavailable.

Validate and start the deployment:

```powershell
docker compose config --quiet
docker compose up --build -d --wait
docker compose ps
```

Open [http://127.0.0.1:8000](http://127.0.0.1:8000), or the configured `APP_PORT`. Check the container health endpoint:

```powershell
Invoke-RestMethod http://127.0.0.1:8000/api/health
```

Review logs or stop the deployment:

```powershell
docker compose logs -f app
docker compose down
```

`docker compose down` preserves the named MySQL volume and its records.

## Verified Deployment Result

A clean Docker Desktop deployment was executed on 28 July 2026 with transient generated secrets. The validation volume was removed after the test, and no validation credentials were written to the repository.

| Acceptance check | Recorded result |
|---|---|
| Compose image build | FreshTrack Python 3.12 image built successfully with Gunicorn 26.0.0. |
| Container health | `freshtrack-app-1` and `freshtrack-mysql-1` both reached `healthy`. |
| Database health | `/api/health` returned HTTP 200 with `database: connected`. |
| Authentication | Registration, session creation, logout, login, and session restoration all passed over the documented local URL. |
| Schema | `users`, `foods`, `shopping_items`, and `food_outcomes` were present in MySQL 8.4. |
| Runtime hardening | Gunicorn ran as the unprivileged `freshtrack` user with two workers and no runtime errors. |
| Public file protection | `.env`, `README.md`, `backend/schema.sql`, and the test directory returned HTTP 404. |
| Automated regression | 82 JavaScript and 43 Python tests passed before release. |

## Container Architecture

```mermaid
flowchart LR
    Browser[User browser]
    Port[Host port 8000]
    Gunicorn[Gunicorn WSGI server]
    Flask[FreshTrack Flask app]
    MySQL[(MySQL 8.4)]
    Volume[(Named data volume)]

    Browser --> Port
    Port --> Gunicorn
    Gunicorn --> Flask
    Flask -->|Private Compose network| MySQL
    MySQL --> Volume
```

## Production and Security Decisions

- The Docker image uses Python 3.12 and runs the application as an unprivileged `freshtrack` user.
- Gunicorn replaces the Flask development server for the container deployment.
- `.dockerignore` excludes `.env`, Git metadata, tests, reports, and documentation from the runtime image.
- Gunicorn's unused control socket is disabled so the unprivileged runtime does not require a writable home directory.
- Production mode refuses to start without `FLASK_SECRET_KEY`.
- Production defaults to secure session cookies. The Compose default disables the flag only for its local HTTP demonstration; an HTTPS deployment must set `SESSION_COOKIE_SECURE=1`.
- MySQL is not published to the host; only the Flask/Gunicorn port is exposed.
- The application account receives access to the dedicated FreshTrack database rather than using the MySQL root account.
- MySQL and the application both have health checks, and the application waits for a healthy database.
- MySQL data is retained in the `freshtrack_mysql_data` named volume.
- TheMealDB remains optional; local recipes keep the core workflow available during external API failure.

## Verified Deployment Acceptance Checklist

This completed checklist records the clean Docker Compose acceptance run performed on 28 July 2026. Repeat the same checks before the classroom demonstration if the local environment or release commit changes.

- [x] `.env` contains new passwords and is not committed.
- [x] `docker compose config --quiet` succeeds.
- [x] Both services report healthy in `docker compose ps`.
- [x] `/api/health` returns HTTP 200 and `database: connected`.
- [x] A user can register, log out, and log in again.
- [x] Pantry, shopping, outcomes, dashboard, recipes, and admin authorisation behave as demonstrated.
- [x] `.env`, `/backend/schema.sql`, `/tests`, and `/README.md` return 404 through the web server.
- [x] GitHub Actions and the local 125-test suite pass for the release commit.

## Operational Notes

The health endpoint deliberately returns 503 when MySQL is unavailable, allowing a container platform to restart or remove an unhealthy instance from service. For a public deployment, HTTPS termination, managed secrets, database backups, monitoring, and a domain name should be provided by the selected hosting platform.
