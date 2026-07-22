from uuid import uuid4

from backend.shopping_repository import ShoppingRepositoryError


class ShoppingValidationError(Exception):
    """Raised when submitted shopping-list data is invalid."""


class ShoppingNotFoundError(Exception):
    """Raised when a shopping item is missing or owned by another user."""


class ShoppingServiceUnavailableError(Exception):
    """Raised when shopping-list data cannot be accessed safely."""


class ShoppingService:
    """Applies shopping-list validation and ownership rules."""

    def __init__(self, shopping_repository):
        self.shopping_repository = shopping_repository

    def list_items(self, user_id):
        """Return only the authenticated user's shopping-list records."""
        try:
            return self.shopping_repository.list_for_user(user_id)
        except ShoppingRepositoryError as error:
            raise ShoppingServiceUnavailableError(
                "Unable to load the shopping list right now."
            ) from error

    def create_item(self, user_id, data):
        """Validate and create a private shopping-list item."""
        name = str(data.get("name") or "").strip()
        if not name:
            raise ShoppingValidationError("Shopping item name is required.")
        if len(name) > 120:
            raise ShoppingValidationError("Shopping item name must not exceed 120 characters.")

        item = {
            "id": f"shop_{uuid4().hex}",
            "user_id": user_id,
            "name": name,
            "completed": False,
        }

        try:
            return self.shopping_repository.create(item)
        except ShoppingRepositoryError as error:
            raise ShoppingServiceUnavailableError(
                "Unable to add the shopping item right now."
            ) from error

    def update_item(self, user_id, item_id, data):
        """Set an owned item's completion state using a real JSON boolean."""
        completed = data.get("completed")
        if not isinstance(completed, bool):
            raise ShoppingValidationError("Completed must be true or false.")

        try:
            item = self.shopping_repository.update_completed(item_id, user_id, completed)
        except ShoppingRepositoryError as error:
            raise ShoppingServiceUnavailableError(
                "Unable to update the shopping item right now."
            ) from error

        if not item:
            raise ShoppingNotFoundError("This shopping item was not found.")
        return item

    def delete_item(self, user_id, item_id):
        """Delete an owned shopping-list item."""
        try:
            deleted = self.shopping_repository.delete(item_id, user_id)
        except ShoppingRepositoryError as error:
            raise ShoppingServiceUnavailableError(
                "Unable to delete the shopping item right now."
            ) from error

        if not deleted:
            raise ShoppingNotFoundError("This shopping item was not found.")
