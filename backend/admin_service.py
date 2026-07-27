from backend.admin_repository import AdminRepositoryError
from backend.user_repository import RepositoryError


class AdminAuthenticationError(Exception):
    """Raised when an admin operation has no valid authenticated user."""


class AdminAuthorizationError(Exception):
    """Raised when an authenticated user does not have the admin role."""


class AdminServiceUnavailableError(Exception):
    """Raised when admin data cannot be inspected safely."""


class AdminService:
    """Applies role checks and output allowlists to database inspection."""

    RECORD_FIELDS = {
        "users": ("id", "name", "email", "role", "createdAt"),
        "foods": ("id", "userId", "name", "category", "quantity", "expiryDate"),
        "shoppingItems": ("id", "userId", "name", "completed"),
        "foodOutcomes": ("id", "userId", "foodName", "outcome", "recordedAt"),
    }

    def __init__(self, user_repository, admin_repository):
        self.user_repository = user_repository
        self.admin_repository = admin_repository

    def authorise(self, user_id):
        """Require an existing authenticated user whose stored role is admin."""
        if not user_id:
            raise AdminAuthenticationError("Authentication is required.")

        try:
            user = self.user_repository.find_by_id(user_id)
        except RepositoryError as error:
            raise AdminServiceUnavailableError(
                "Unable to verify administrator access right now."
            ) from error

        if not user:
            raise AdminAuthenticationError("Authentication is required.")
        if user.get("role") != "admin":
            raise AdminAuthorizationError("Administrator access is required.")

        return {key: user[key] for key in ("id", "name", "email", "role")}

    def get_records(self, user_id):
        """Return only explicitly allowed record fields to an authorised admin."""
        self.authorise(user_id)

        try:
            records = self.admin_repository.get_records()
        except AdminRepositoryError as error:
            raise AdminServiceUnavailableError(
                "Unable to inspect records right now."
            ) from error

        return {
            group: [
                {field: row.get(field) for field in fields}
                for row in records.get(group, [])
            ]
            for group, fields in self.RECORD_FIELDS.items()
        }
