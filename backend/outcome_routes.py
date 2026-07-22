from flask import Blueprint, jsonify, request, session

from backend.outcome_service import (
    OutcomeNotFoundError,
    OutcomeServiceUnavailableError,
    OutcomeValidationError,
)


def create_outcome_blueprint(outcome_service):
    """Create authenticated food-outcome routes around an injected service."""
    blueprint = Blueprint("outcomes", __name__, url_prefix="/api/food-outcomes")

    def authentication_error():
        return jsonify({"success": False, "message": "Authentication required."}), 401

    def service_error(error):
        return jsonify({"success": False, "message": str(error)}), 503

    @blueprint.get("")
    def list_outcomes():
        user_id = session.get("user_id")
        if not user_id:
            return authentication_error()

        try:
            outcomes = outcome_service.list_outcomes(user_id)
        except OutcomeServiceUnavailableError as error:
            return service_error(error)
        return jsonify({"outcomes": outcomes})

    @blueprint.post("")
    def record_outcome():
        user_id = session.get("user_id")
        if not user_id:
            return authentication_error()

        try:
            outcome = outcome_service.record_outcome(
                user_id,
                request.get_json(silent=True) or {},
            )
        except OutcomeValidationError as error:
            return jsonify({"success": False, "message": str(error)}), 400
        except OutcomeNotFoundError as error:
            return jsonify({"success": False, "message": str(error)}), 404
        except OutcomeServiceUnavailableError as error:
            return service_error(error)
        return jsonify({"success": True, "outcome": outcome}), 201

    return blueprint
