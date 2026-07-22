from flask import Blueprint, jsonify, request, session

from backend.food_service import (
    FoodNotFoundError,
    FoodServiceUnavailableError,
    FoodValidationError,
)


def create_food_blueprint(food_service):
    """Create authenticated pantry routes around an injected FoodService."""
    blueprint = Blueprint("foods", __name__, url_prefix="/api/foods")

    def current_user_id():
        """Read the pantry owner from the trusted server session."""
        return session.get("user_id")

    def authentication_error():
        return jsonify({"success": False, "message": "Authentication required."}), 401

    def service_error(error):
        return jsonify({"success": False, "message": str(error)}), 503

    @blueprint.get("")
    def list_foods():
        user_id = current_user_id()
        if not user_id:
            return authentication_error()

        try:
            foods = food_service.list_foods(user_id)
        except FoodServiceUnavailableError as error:
            return service_error(error)

        return jsonify({"foods": foods})

    @blueprint.post("")
    def create_food():
        user_id = current_user_id()
        if not user_id:
            return authentication_error()

        try:
            food = food_service.create_food(user_id, request.get_json(silent=True) or {})
        except FoodValidationError as error:
            return jsonify({"success": False, "message": str(error)}), 400
        except FoodServiceUnavailableError as error:
            return service_error(error)

        return jsonify({"success": True, "food": food}), 201

    @blueprint.put("/<food_id>")
    def update_food(food_id):
        user_id = current_user_id()
        if not user_id:
            return authentication_error()

        try:
            food = food_service.update_food(
                user_id,
                food_id,
                request.get_json(silent=True) or {},
            )
        except FoodValidationError as error:
            return jsonify({"success": False, "message": str(error)}), 400
        except FoodNotFoundError as error:
            return jsonify({"success": False, "message": str(error)}), 404
        except FoodServiceUnavailableError as error:
            return service_error(error)

        return jsonify({"success": True, "food": food})

    @blueprint.delete("/<food_id>")
    def delete_food(food_id):
        user_id = current_user_id()
        if not user_id:
            return authentication_error()

        try:
            food_service.delete_food(user_id, food_id)
        except FoodNotFoundError as error:
            return jsonify({"success": False, "message": str(error)}), 404
        except FoodServiceUnavailableError as error:
            return service_error(error)

        return jsonify({"success": True})

    return blueprint
