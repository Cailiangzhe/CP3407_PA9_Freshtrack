from flask import Blueprint, jsonify, request, session

from backend.shopping_service import (
    ShoppingNotFoundError,
    ShoppingServiceUnavailableError,
    ShoppingValidationError,
)


def create_shopping_blueprint(shopping_service):
    """Create authenticated shopping-list routes around an injected service."""
    blueprint = Blueprint("shopping", __name__, url_prefix="/api/shopping-items")

    def authentication_error():
        return jsonify({"success": False, "message": "Authentication required."}), 401

    def service_error(error):
        return jsonify({"success": False, "message": str(error)}), 503

    @blueprint.get("")
    def list_items():
        user_id = session.get("user_id")
        if not user_id:
            return authentication_error()

        try:
            items = shopping_service.list_items(user_id)
        except ShoppingServiceUnavailableError as error:
            return service_error(error)
        return jsonify({"items": items})

    @blueprint.post("")
    def create_item():
        user_id = session.get("user_id")
        if not user_id:
            return authentication_error()

        try:
            item = shopping_service.create_item(user_id, request.get_json(silent=True) or {})
        except ShoppingValidationError as error:
            return jsonify({"success": False, "message": str(error)}), 400
        except ShoppingServiceUnavailableError as error:
            return service_error(error)
        return jsonify({"success": True, "item": item}), 201

    @blueprint.put("/<item_id>")
    def update_item(item_id):
        user_id = session.get("user_id")
        if not user_id:
            return authentication_error()

        try:
            item = shopping_service.update_item(
                user_id,
                item_id,
                request.get_json(silent=True) or {},
            )
        except ShoppingValidationError as error:
            return jsonify({"success": False, "message": str(error)}), 400
        except ShoppingNotFoundError as error:
            return jsonify({"success": False, "message": str(error)}), 404
        except ShoppingServiceUnavailableError as error:
            return service_error(error)
        return jsonify({"success": True, "item": item})

    @blueprint.delete("/<item_id>")
    def delete_item(item_id):
        user_id = session.get("user_id")
        if not user_id:
            return authentication_error()

        try:
            shopping_service.delete_item(user_id, item_id)
        except ShoppingNotFoundError as error:
            return jsonify({"success": False, "message": str(error)}), 404
        except ShoppingServiceUnavailableError as error:
            return service_error(error)
        return jsonify({"success": True})

    return blueprint
