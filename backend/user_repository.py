from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError


class RepositoryError(Exception):
    """Represents a database failure without exposing SQL details to API callers."""


class MySQLUserRepository:
    """Reads and writes FreshTrack users through parameterised SQL queries."""

    def __init__(self, database):
        self.database = database

    def find_by_email(self, email):
        """Return one user by normalised email, or None when no account exists."""
        statement = text(
            """
            SELECT id, name, email, password_hash, role
            FROM users
            WHERE email = :email
            LIMIT 1
            """
        )

        try:
            with self.database.connect() as connection:
                row = connection.execute(statement, {"email": email}).mappings().first()
                return dict(row) if row else None
        except SQLAlchemyError as error:
            raise RepositoryError("User lookup failed.") from error

    def find_by_id(self, user_id):
        """Return one user by ID so an authenticated Flask session can restore its profile."""
        statement = text(
            """
            SELECT id, name, email, password_hash, role
            FROM users
            WHERE id = :user_id
            LIMIT 1
            """
        )

        try:
            with self.database.connect() as connection:
                row = connection.execute(statement, {"user_id": user_id}).mappings().first()
                return dict(row) if row else None
        except SQLAlchemyError as error:
            raise RepositoryError("User session lookup failed.") from error

    def create(self, user):
        """Insert a new user and return a safe copy of the stored account."""
        statement = text(
            """
            INSERT INTO users (id, name, email, password_hash, role)
            VALUES (:id, :name, :email, :password_hash, :role)
            """
        )

        try:
            with self.database.begin() as connection:
                connection.execute(statement, user)
        except SQLAlchemyError as error:
            raise RepositoryError("User creation failed.") from error

        return {key: user[key] for key in ("id", "name", "email", "role")}
