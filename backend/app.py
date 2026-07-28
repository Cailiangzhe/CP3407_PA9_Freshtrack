from pathlib import Path

from dotenv import load_dotenv
from flask import Flask, abort, jsonify, send_from_directory, session

from backend.admin_repository import MySQLAdminRepository
from backend.admin_routes import create_admin_blueprint
from backend.admin_service import (
    AdminAuthenticationError,
    AdminAuthorizationError,
    AdminService,
    AdminServiceUnavailableError,
)
from backend.auth_routes import create_auth_blueprint
from backend.auth_service import AuthService
from backend.config import load_config
from backend.database import Database
from backend.food_repository import MySQLFoodRepository
from backend.food_routes import create_food_blueprint
from backend.food_service import FoodService
from backend.outcome_repository import MySQLOutcomeRepository
from backend.outcome_routes import create_outcome_blueprint
from backend.outcome_service import OutcomeService
from backend.shopping_repository import MySQLShoppingRepository
from backend.shopping_routes import create_shopping_blueprint
from backend.shopping_service import ShoppingService
from backend.user_repository import MySQLUserRepository


PROJECT_ROOT = Path(__file__).resolve().parents[1]
PUBLIC_PAGES = {
    "index.html",
    "register.html",
    "pantry.html",
    "dashboard.html",
}


def create_app(
    test_config=None,
    user_repository=None,
    food_repository=None,
    shopping_repository=None,
    outcome_repository=None,
    admin_repository=None,
    database=None,
):
    """Create FreshTrack with replaceable database dependencies for automated tests."""
    load_dotenv(PROJECT_ROOT / ".env")

    app = Flask(__name__, static_folder=None)
    app.config.from_mapping(load_config())
    if test_config:
        app.config.update(test_config)

    active_database = database or Database(app.config["DATABASE_URL"])
    active_repository = user_repository or MySQLUserRepository(active_database)
    active_food_repository = food_repository or MySQLFoodRepository(active_database)
    active_shopping_repository = shopping_repository or MySQLShoppingRepository(active_database)
    active_outcome_repository = outcome_repository or MySQLOutcomeRepository(active_database)
    active_admin_repository = admin_repository or MySQLAdminRepository(active_database)
    active_admin_service = AdminService(active_repository, active_admin_repository)
    app.extensions["freshtrack_database"] = active_database
    app.extensions["freshtrack_user_repository"] = active_repository
    app.extensions["freshtrack_food_repository"] = active_food_repository
    app.extensions["freshtrack_shopping_repository"] = active_shopping_repository
    app.extensions["freshtrack_outcome_repository"] = active_outcome_repository
    app.extensions["freshtrack_admin_repository"] = active_admin_repository
    app.register_blueprint(create_auth_blueprint(AuthService(active_repository)))
    app.register_blueprint(create_food_blueprint(FoodService(active_food_repository)))
    app.register_blueprint(
        create_shopping_blueprint(ShoppingService(active_shopping_repository))
    )
    app.register_blueprint(
        create_outcome_blueprint(OutcomeService(active_outcome_repository))
    )
    app.register_blueprint(create_admin_blueprint(active_admin_service))

    @app.get("/")
    def index():
        return send_from_directory(PROJECT_ROOT, "index.html")

    @app.get("/assets/<path:filename>")
    def public_asset(filename):
        """Serve only browser assets from the dedicated public directory."""
        return send_from_directory(PROJECT_ROOT / "assets", filename)

    @app.get("/admin.html")
    def admin_page():
        try:
            active_admin_service.authorise(session.get("user_id"))
        except AdminAuthenticationError as error:
            session.clear()
            return jsonify({"success": False, "message": str(error)}), 401
        except AdminAuthorizationError as error:
            return jsonify({"success": False, "message": str(error)}), 403
        except AdminServiceUnavailableError as error:
            return jsonify({"success": False, "message": str(error)}), 503

        return send_from_directory(PROJECT_ROOT, "admin.html")

    @app.get("/api/health")
    def health():
        try:
            active_database.ping()
        except Exception:
            return jsonify({"status": "unavailable", "database": "unavailable"}), 503
        return jsonify({"status": "ok", "database": "connected"})

    @app.get("/<page_name>")
    def public_page(page_name):
        """Serve only the explicitly approved browser pages."""
        if page_name not in PUBLIC_PAGES:
            abort(404)
        return send_from_directory(PROJECT_ROOT, page_name)

    return app
