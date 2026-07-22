from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError


class FoodRepositoryError(Exception):
    """Represents a pantry database failure without exposing SQL details."""


class MySQLFoodRepository:
    """Reads and writes pantry records through parameterised MySQL queries."""

    def __init__(self, database):
        self.database = database

    @staticmethod
    def _to_food(row):
        """Convert a database row into the camel-case shape used by the browser."""
        if not row:
            return None

        record = dict(row)
        return {
            "id": record["id"],
            "userId": record["user_id"],
            "name": record["name"],
            "category": record["category"],
            "quantity": float(record["quantity"]),
            "purchaseDate": record["purchase_date"].isoformat(),
            "expiryDate": record["expiry_date"].isoformat(),
            "price": float(record["price"]),
        }

    def list_for_user(self, user_id):
        """Return pantry records owned by one authenticated user."""
        statement = text(
            """
            SELECT id, user_id, name, category, quantity, purchase_date, expiry_date, price
            FROM foods
            WHERE user_id = :user_id
            ORDER BY expiry_date, created_at
            """
        )

        try:
            with self.database.connect() as connection:
                rows = connection.execute(statement, {"user_id": user_id}).mappings().all()
                return [self._to_food(row) for row in rows]
        except SQLAlchemyError as error:
            raise FoodRepositoryError("Pantry lookup failed.") from error

    def find_for_user(self, food_id, user_id):
        """Return a pantry record only when it belongs to the supplied user."""
        statement = text(
            """
            SELECT id, user_id, name, category, quantity, purchase_date, expiry_date, price
            FROM foods
            WHERE id = :food_id AND user_id = :user_id
            LIMIT 1
            """
        )

        try:
            with self.database.connect() as connection:
                row = connection.execute(
                    statement,
                    {"food_id": food_id, "user_id": user_id},
                ).mappings().first()
                return self._to_food(row)
        except SQLAlchemyError as error:
            raise FoodRepositoryError("Pantry record lookup failed.") from error

    def create(self, food):
        """Insert a pantry record and return its browser-facing representation."""
        statement = text(
            """
            INSERT INTO foods (
              id, user_id, name, category, quantity, purchase_date, expiry_date, price
            ) VALUES (
              :id, :user_id, :name, :category, :quantity, :purchase_date, :expiry_date, :price
            )
            """
        )

        try:
            with self.database.begin() as connection:
                connection.execute(statement, food)
        except SQLAlchemyError as error:
            raise FoodRepositoryError("Pantry record creation failed.") from error

        return self.find_for_user(food["id"], food["user_id"])

    def update(self, food_id, user_id, food):
        """Update a pantry record without allowing its owner or identity to change."""
        statement = text(
            """
            UPDATE foods
            SET name = :name,
                category = :category,
                quantity = :quantity,
                purchase_date = :purchase_date,
                expiry_date = :expiry_date,
                price = :price
            WHERE id = :food_id AND user_id = :user_id
            """
        )
        parameters = {**food, "food_id": food_id, "user_id": user_id}

        try:
            with self.database.begin() as connection:
                connection.execute(statement, parameters)
        except SQLAlchemyError as error:
            raise FoodRepositoryError("Pantry record update failed.") from error

        return self.find_for_user(food_id, user_id)

    def delete(self, food_id, user_id):
        """Delete a pantry record only when it belongs to the supplied user."""
        statement = text(
            """
            DELETE FROM foods
            WHERE id = :food_id AND user_id = :user_id
            """
        )

        try:
            with self.database.begin() as connection:
                result = connection.execute(
                    statement,
                    {"food_id": food_id, "user_id": user_id},
                )
                return result.rowcount > 0
        except SQLAlchemyError as error:
            raise FoodRepositoryError("Pantry record deletion failed.") from error
