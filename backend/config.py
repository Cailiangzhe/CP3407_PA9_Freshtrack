import os
import secrets

from sqlalchemy import URL


def build_database_url():
    """Build a SQLAlchemy URL without exposing the database password in source code."""
    return URL.create(
        drivername="mysql+pymysql",
        username=os.getenv("MYSQL_USER", "freshtrack_app"),
        password=os.getenv("MYSQL_PASSWORD", ""),
        host=os.getenv("MYSQL_HOST", "127.0.0.1"),
        port=int(os.getenv("MYSQL_PORT", "3306")),
        database=os.getenv("MYSQL_DATABASE", "freshtrack_cp3407"),
        query={"charset": "utf8mb4"},
    )


def read_boolean_setting(name, default):
    """Read an optional boolean environment setting with strict validation."""
    value = os.getenv(name)
    if value is None:
        return default

    normalised = value.strip().lower()
    if normalised in {"1", "true", "yes", "on"}:
        return True
    if normalised in {"0", "false", "no", "off"}:
        return False

    raise RuntimeError(f"{name} must be a boolean value.")


def load_config():
    """Return secure Flask and database settings from environment variables."""
    environment = os.getenv("FRESHTRACK_ENV", "development").strip().lower()
    secret_key = os.getenv("FLASK_SECRET_KEY", "").strip()

    if environment == "production" and not secret_key:
        raise RuntimeError("FLASK_SECRET_KEY is required in production.")
    if not secret_key:
        secret_key = secrets.token_hex(32)

    return {
        "SECRET_KEY": secret_key,
        "DATABASE_URL": build_database_url(),
        "SESSION_COOKIE_HTTPONLY": True,
        "SESSION_COOKIE_SAMESITE": "Lax",
        "SESSION_COOKIE_SECURE": read_boolean_setting(
            "SESSION_COOKIE_SECURE",
            environment == "production",
        ),
    }
