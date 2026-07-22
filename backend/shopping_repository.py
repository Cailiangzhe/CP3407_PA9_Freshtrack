from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError


class ShoppingRepositoryError(Exception):
    """Represents a shopping-list database failure without exposing SQL details."""


class MySQLShoppingRepository:
    """Reads and writes private shopping-list records in MySQL."""

    def __init__(self, database):
        self.database = database

    @staticmethod
    def _to_item(row):
        """Convert a database row into the shape used by the browser."""
        if not row:
            return None

        record = dict(row)
        return {
            "id": record["id"],
            "userId": record["user_id"],
            "name": record["name"],
            "completed": bool(record["completed"]),
        }

    def list_for_user(self, user_id):
        """Return shopping items owned by one authenticated user."""
        statement = text(
            """
            SELECT id, user_id, name, completed
            FROM shopping_items
            WHERE user_id = :user_id
            ORDER BY completed, created_at
            """
        )

        try:
            with self.database.connect() as connection:
                rows = connection.execute(statement, {"user_id": user_id}).mappings().all()
                return [self._to_item(row) for row in rows]
        except SQLAlchemyError as error:
            raise ShoppingRepositoryError("Shopping-list lookup failed.") from error

    def find_for_user(self, item_id, user_id):
        """Return one item only when it belongs to the supplied user."""
        statement = text(
            """
            SELECT id, user_id, name, completed
            FROM shopping_items
            WHERE id = :item_id AND user_id = :user_id
            LIMIT 1
            """
        )

        try:
            with self.database.connect() as connection:
                row = connection.execute(
                    statement,
                    {"item_id": item_id, "user_id": user_id},
                ).mappings().first()
                return self._to_item(row)
        except SQLAlchemyError as error:
            raise ShoppingRepositoryError("Shopping-list item lookup failed.") from error

    def create(self, item):
        """Insert a private shopping-list item."""
        statement = text(
            """
            INSERT INTO shopping_items (id, user_id, name, completed)
            VALUES (:id, :user_id, :name, :completed)
            """
        )

        try:
            with self.database.begin() as connection:
                connection.execute(statement, item)
        except SQLAlchemyError as error:
            raise ShoppingRepositoryError("Shopping-list item creation failed.") from error

        return self.find_for_user(item["id"], item["user_id"])

    def update_completed(self, item_id, user_id, completed):
        """Update completion only when the item belongs to the supplied user."""
        statement = text(
            """
            UPDATE shopping_items
            SET completed = :completed
            WHERE id = :item_id AND user_id = :user_id
            """
        )

        try:
            with self.database.begin() as connection:
                connection.execute(
                    statement,
                    {"item_id": item_id, "user_id": user_id, "completed": completed},
                )
        except SQLAlchemyError as error:
            raise ShoppingRepositoryError("Shopping-list item update failed.") from error

        return self.find_for_user(item_id, user_id)

    def delete(self, item_id, user_id):
        """Delete a shopping item only when it belongs to the supplied user."""
        statement = text(
            """
            DELETE FROM shopping_items
            WHERE id = :item_id AND user_id = :user_id
            """
        )

        try:
            with self.database.begin() as connection:
                result = connection.execute(
                    statement,
                    {"item_id": item_id, "user_id": user_id},
                )
                return result.rowcount > 0
        except SQLAlchemyError as error:
            raise ShoppingRepositoryError("Shopping-list item deletion failed.") from error
