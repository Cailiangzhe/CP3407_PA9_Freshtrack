from datetime import date
from decimal import Decimal, InvalidOperation
from uuid import uuid4

from backend.food_repository import FoodRepositoryError


class FoodValidationError(Exception):
    """Raised when submitted pantry data is invalid."""


class FoodNotFoundError(Exception):
    """Raised when a pantry record is missing or owned by another user."""


class FoodServiceUnavailableError(Exception):
    """Raised when pantry data cannot be accessed safely."""


class FoodService:
    """Applies pantry validation and ownership rules independently from Flask."""

    def __init__(self, food_repository):
        self.food_repository = food_repository

    @staticmethod
    def _parse_date(value, field_name):
        """Parse one required ISO date without accepting ambiguous date formats."""
        try:
            return date.fromisoformat(str(value or ""))
        except ValueError as error:
            raise FoodValidationError(f"{field_name} must use YYYY-MM-DD format.") from error

    @staticmethod
    def _parse_decimal(value, field_name, minimum):
        """Parse one numeric field and enforce its minimum accepted value."""
        try:
            number = Decimal(str(value))
        except (InvalidOperation, ValueError) as error:
            raise FoodValidationError(f"{field_name} must be a valid number.") from error

        if not number.is_finite() or number < minimum:
            raise FoodValidationError(f"{field_name} must be at least {minimum}.")
        return number

    def _validate(self, data):
        """Normalise all fields shared by pantry create and update operations."""
        name = str(data.get("name") or "").strip()
        category = str(data.get("category") or "").strip()
        if not name or not category:
            raise FoodValidationError("Name and category are required.")
        if len(name) > 120:
            raise FoodValidationError("Name must not exceed 120 characters.")
        if len(category) > 80:
            raise FoodValidationError("Category must not exceed 80 characters.")

        purchase_date = self._parse_date(data.get("purchaseDate"), "Purchase date")
        expiry_date = self._parse_date(data.get("expiryDate"), "Expiry date")
        if expiry_date < purchase_date:
            raise FoodValidationError("Expiry date cannot be before purchase date.")

        return {
            "name": name,
            "category": category,
            "quantity": self._parse_decimal(data.get("quantity"), "Quantity", Decimal("1")),
            "purchase_date": purchase_date,
            "expiry_date": expiry_date,
            "price": self._parse_decimal(data.get("price"), "Price", Decimal("0")),
        }

    def list_foods(self, user_id):
        """Return only the authenticated user's pantry records."""
        try:
            return self.food_repository.list_for_user(user_id)
        except FoodRepositoryError as error:
            raise FoodServiceUnavailableError("Unable to load pantry records right now.") from error

    def create_food(self, user_id, data):
        """Validate and create a pantry record owned by the authenticated user."""
        food = {
            "id": f"food_{uuid4().hex}",
            "user_id": user_id,
            **self._validate(data),
        }

        try:
            return self.food_repository.create(food)
        except FoodRepositoryError as error:
            raise FoodServiceUnavailableError("Unable to add the pantry item right now.") from error

    def update_food(self, user_id, food_id, data):
        """Validate and update an owned pantry record."""
        food = self._validate(data)

        try:
            updated_food = self.food_repository.update(food_id, user_id, food)
        except FoodRepositoryError as error:
            raise FoodServiceUnavailableError("Unable to update the pantry item right now.") from error

        if not updated_food:
            raise FoodNotFoundError("This pantry item was not found.")
        return updated_food

    def delete_food(self, user_id, food_id):
        """Delete an owned pantry record and hide records owned by other users."""
        try:
            deleted = self.food_repository.delete(food_id, user_id)
        except FoodRepositoryError as error:
            raise FoodServiceUnavailableError("Unable to delete the pantry item right now.") from error

        if not deleted:
            raise FoodNotFoundError("This pantry item was not found.")
