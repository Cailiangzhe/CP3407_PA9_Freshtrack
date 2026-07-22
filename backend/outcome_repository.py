from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError


class OutcomeRepositoryError(Exception):
    """Represents a food-outcome database failure without exposing SQL details."""


class MySQLOutcomeRepository:
    """Reads outcome history and records pantry outcomes in MySQL transactions."""

    def __init__(self, database):
        self.database = database

    @staticmethod
    def _to_outcome(row):
        """Convert a database row into the shape used by the browser."""
        if not row:
            return None

        record = dict(row)
        recorded_at = record["recorded_at"]
        return {
            "id": record["id"],
            "userId": record["user_id"],
            "foodId": record["food_id"],
            "foodName": record["food_name"],
            "outcome": record["outcome"],
            "recordedAt": recorded_at.date().isoformat(),
        }

    def list_for_user(self, user_id):
        """Return one user's outcome history with the newest records first."""
        statement = text(
            """
            SELECT id, user_id, food_id, food_name, outcome, recorded_at
            FROM food_outcomes
            WHERE user_id = :user_id
            ORDER BY recorded_at DESC, id DESC
            """
        )

        try:
            with self.database.connect() as connection:
                rows = connection.execute(statement, {"user_id": user_id}).mappings().all()
                return [self._to_outcome(row) for row in rows]
        except SQLAlchemyError as error:
            raise OutcomeRepositoryError("Food-outcome lookup failed.") from error

    def record_and_remove_food(self, record):
        """Record an outcome and remove its owned pantry item in one transaction."""
        select_food = text(
            """
            SELECT id, name
            FROM foods
            WHERE id = :food_id AND user_id = :user_id
            FOR UPDATE
            """
        )
        insert_outcome = text(
            """
            INSERT INTO food_outcomes (id, user_id, food_id, food_name, outcome)
            VALUES (:id, :user_id, :food_id, :food_name, :outcome)
            """
        )
        delete_food = text(
            """
            DELETE FROM foods
            WHERE id = :food_id AND user_id = :user_id
            """
        )
        select_outcome = text(
            """
            SELECT id, user_id, food_id, food_name, outcome, recorded_at
            FROM food_outcomes
            WHERE id = :id AND user_id = :user_id
            LIMIT 1
            """
        )

        try:
            with self.database.begin() as connection:
                food = connection.execute(
                    select_food,
                    {"food_id": record["food_id"], "user_id": record["user_id"]},
                ).mappings().first()
                if not food:
                    return None

                stored_record = {**record, "food_name": food["name"]}
                connection.execute(insert_outcome, stored_record)
                connection.execute(
                    delete_food,
                    {"food_id": record["food_id"], "user_id": record["user_id"]},
                )
                row = connection.execute(
                    select_outcome,
                    {"id": record["id"], "user_id": record["user_id"]},
                ).mappings().first()
                return self._to_outcome(row)
        except SQLAlchemyError as error:
            raise OutcomeRepositoryError("Food-outcome recording failed.") from error
