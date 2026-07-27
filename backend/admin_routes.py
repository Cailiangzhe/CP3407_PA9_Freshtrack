from flask import Blueprint, jsonify, session

from backend.admin_service import (
    AdminAuthenticationError,
    AdminAuthorizationError,
    AdminServiceUnavailableError,
)


def create_admin_blueprint(admin_service):
    """Create read-only record-inspection routes for authorised administrators."""
    blueprint = Blueprint("admin", __name__, url_prefix="/api/admin")

    @blueprint.get("/records")
    def records():
        user_id = session.get("user_id")
        if not user_id:
            return jsonify({"success": False, "message": "Authentication is required."}), 401

        try:
            record_snapshot = admin_service.get_records(user_id)
        except AdminAuthenticationError as error:
            session.clear()
            return jsonify({"success": False, "message": str(error)}), 401
        except AdminAuthorizationError as error:
            return jsonify({"success": False, "message": str(error)}), 403
        except AdminServiceUnavailableError as error:
            return jsonify({"success": False, "message": str(error)}), 503

        return jsonify({"success": True, "records": record_snapshot})

    return blueprint
