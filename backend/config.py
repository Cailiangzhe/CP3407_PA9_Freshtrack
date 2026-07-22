import os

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


def load_config():
    """Return the Flask and database settings loaded from environment variables."""
    return {
        "SECRET_KEY": os.getenv("FLASK_SECRET_KEY", "development-only-change-me"),
        "DATABASE_URL": build_database_url(),
        "SESSION_COOKIE_HTTPONLY": True,
        "SESSION_COOKIE_SAMESITE": "Lax",
    }
