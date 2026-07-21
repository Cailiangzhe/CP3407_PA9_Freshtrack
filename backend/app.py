from pathlib import Path

from dotenv import load_dotenv
from flask import Flask, jsonify, send_from_directory

from backend.auth_routes import create_auth_blueprint
from backend.auth_service import AuthService
from backend.config import load_config
from backend.database import Database
from backend.user_repository import MySQLUserRepository


PROJECT_ROOT = Path(__file__).resolve().parents[1]


def create_app(test_config=None, user_repository=None, database=None):
    """Create FreshTrack with replaceable database dependencies for automated tests."""
    load_dotenv(PROJECT_ROOT / ".env")

    app = Flask(__name__, static_folder=str(PROJECT_ROOT), static_url_path="")
    app.config.from_mapping(load_config())
    if test_config:
        app.config.update(test_config)

    active_database = database or Database(app.config["DATABASE_URL"])
    active_repository = user_repository or MySQLUserRepository(active_database)
    app.extensions["freshtrack_database"] = active_database
    app.extensions["freshtrack_user_repository"] = active_repository
    app.register_blueprint(create_auth_blueprint(AuthService(active_repository)))

    @app.get("/")
    def index():
        return send_from_directory(PROJECT_ROOT, "index.html")

    @app.get("/api/health")
    def health():
        try:
            active_database.ping()
        except Exception:
            return jsonify({"status": "unavailable", "database": "unavailable"}), 503
        return jsonify({"status": "ok", "database": "connected"})

    return app

