from flask import Blueprint, jsonify, request, session

from backend.auth_service import (
    AuthenticationError,
    ConflictError,
    ServiceUnavailableError,
    ValidationError,
)


def create_auth_blueprint(auth_service):
    """Create authentication routes around an injected AuthService instance."""
    blueprint = Blueprint("auth", __name__, url_prefix="/api/auth")

    @blueprint.post("/register")
    def register():
        data = request.get_json(silent=True) or {}

        try:
            user = auth_service.register(data.get("name"), data.get("email"), data.get("password"))
        except ValidationError as error:
            return jsonify({"success": False, "message": str(error)}), 400
        except ConflictError as error:
            return jsonify({"success": False, "message": str(error)}), 409
        except ServiceUnavailableError as error:
            return jsonify({"success": False, "message": str(error)}), 503

        session.clear()
        session["user_id"] = user["id"]
        return jsonify({"success": True, "user": user}), 201

    @blueprint.post("/login")
    def login():
        data = request.get_json(silent=True) or {}

        try:
            user = auth_service.login(data.get("email"), data.get("password"))
        except AuthenticationError as error:
            session.clear()
            return jsonify({"success": False, "message": str(error)}), 401
        except ServiceUnavailableError as error:
            session.clear()
            return jsonify({"success": False, "message": str(error)}), 503

        session.clear()
        session["user_id"] = user["id"]
        return jsonify({"success": True, "user": user})

    @blueprint.post("/logout")
    def logout():
        session.clear()
        return jsonify({"success": True})

    @blueprint.get("/session")
    def current_session():
        user_id = session.get("user_id")
        if not user_id:
            return jsonify({"authenticated": False, "user": None})

        try:
            user = auth_service.get_user(user_id)
        except ServiceUnavailableError as error:
            return jsonify({"authenticated": False, "message": str(error)}), 503

        if not user:
            session.clear()
            return jsonify({"authenticated": False, "user": None})

        return jsonify({"authenticated": True, "user": user})

    return blueprint
