from uuid import uuid4

from werkzeug.security import check_password_hash, generate_password_hash

from backend.user_repository import RepositoryError


class ValidationError(Exception):
    """Raised when submitted registration data is invalid."""


class ConflictError(Exception):
    """Raised when a registration email is already in use."""


class AuthenticationError(Exception):
    """Raised when login credentials cannot be authenticated."""


class ServiceUnavailableError(Exception):
    """Raised when authentication cannot reach its database dependency."""


class AuthService:
    """Implements registration and login rules independently from Flask routes."""

    def __init__(self, user_repository):
        self.user_repository = user_repository

    @staticmethod
    def _normalise_email(email):
        return str(email or "").strip().lower()

    def register(self, name, email, password):
        """Validate and create an account whose password is stored as a secure hash."""
        clean_name = str(name or "").strip()
        clean_email = self._normalise_email(email)

        if not clean_name or not clean_email or not password:
            raise ValidationError("Name, email, and password are required.")
        if len(password) < 6:
            raise ValidationError("Password must contain at least 6 characters.")

        try:
            if self.user_repository.find_by_email(clean_email):
                raise ConflictError("This email is already registered.")

            return self.user_repository.create(
                {
                    "id": f"user_{uuid4().hex}",
                    "name": clean_name,
                    "email": clean_email,
                    "password_hash": generate_password_hash(password),
                    "role": "user",
                }
            )
        except RepositoryError as error:
            raise ServiceUnavailableError("Unable to create the account right now.") from error

    def login(self, email, password):
        """Authenticate credentials and return user data without the password hash."""
        clean_email = self._normalise_email(email)

        try:
            user = self.user_repository.find_by_email(clean_email)
        except RepositoryError as error:
            raise ServiceUnavailableError("Unable to sign in right now.") from error

        if not user or not check_password_hash(user["password_hash"], str(password or "")):
            raise AuthenticationError("Invalid email or password.")

        return {key: user[key] for key in ("id", "name", "email", "role")}

    def get_user(self, user_id):
        """Restore safe user details for an existing authenticated session."""
        try:
            user = self.user_repository.find_by_id(user_id)
        except RepositoryError as error:
            raise ServiceUnavailableError("Unable to verify the session right now.") from error

        if not user:
            return None

        return {key: user[key] for key in ("id", "name", "email", "role")}
