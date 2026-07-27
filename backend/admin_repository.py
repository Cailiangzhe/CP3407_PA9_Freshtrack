from decimal import Decimal

from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError


class AdminRepositoryError(Exception):
    """Represents an admin-inspection database failure without exposing SQL details."""


class MySQLAdminRepository:
    """Reads a limited, password-free snapshot for the protected testing view."""

    def __init__(self, database):
        self.database = database

    @staticmethod
    def _serialise_value(value):
        """Convert database-native date and decimal values into JSON-safe values."""
        if isinstance(value, Decimal):
            return float(value)
        if hasattr(value, "isoformat"):
            return value.isoformat()
        return value

    @classmethod
    def _serialise_rows(cls, rows):
        return [
            {key: cls._serialise_value(value) for key, value in dict(row).items()}
            for row in rows
        ]

    def get_records(self):
        """Return recent records from the four project tables without password hashes."""
        statements = {
            "users": text(
                """
                SELECT id, name, email, role, created_at AS createdAt
                FROM users
                ORDER BY created_at DESC
                LIMIT 200
                """
            ),
            "foods": text(
                """
                SELECT id, user_id AS userId, name, category, quantity,
                       expiry_date AS expiryDate
                FROM foods
                ORDER BY created_at DESC
                LIMIT 200
                """
            ),
            "shoppingItems": text(
                """
                SELECT id, user_id AS userId, name, completed
                FROM shopping_items
                ORDER BY created_at DESC
                LIMIT 200
                """
            ),
            "foodOutcomes": text(
                """
                SELECT id, user_id AS userId, food_name AS foodName, outcome,
                       recorded_at AS recordedAt
                FROM food_outcomes
                ORDER BY recorded_at DESC
                LIMIT 200
                """
            ),
        }

        try:
            with self.database.connect() as connection:
                return {
                    name: self._serialise_rows(
                        connection.execute(statement).mappings().all()
                    )
                    for name, statement in statements.items()
                }
        except SQLAlchemyError as error:
            raise AdminRepositoryError("Admin record inspection failed.") from error
