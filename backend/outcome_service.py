from uuid import uuid4

from backend.outcome_repository import OutcomeRepositoryError


class OutcomeValidationError(Exception):
    """Raised when submitted food-outcome data is invalid."""


class OutcomeNotFoundError(Exception):
    """Raised when the selected food is missing or owned by another user."""


class OutcomeServiceUnavailableError(Exception):
    """Raised when food-outcome data cannot be accessed safely."""


class OutcomeService:
    """Applies outcome validation and delegates transactional recording."""

    SUPPORTED_OUTCOMES = {"Eaten", "Expired", "Discarded", "Donated"}

    def __init__(self, outcome_repository):
        self.outcome_repository = outcome_repository

    def list_outcomes(self, user_id):
        """Return only the authenticated user's food-outcome history."""
        try:
            return self.outcome_repository.list_for_user(user_id)
        except OutcomeRepositoryError as error:
            raise OutcomeServiceUnavailableError(
                "Unable to load food outcomes right now."
            ) from error

    def record_outcome(self, user_id, data):
        """Validate and record an outcome for an owned pantry item."""
        food_id = str(data.get("foodId") or "").strip()
        outcome = str(data.get("outcome") or "").strip()
        if not food_id:
            raise OutcomeValidationError("A pantry food item is required.")
        if outcome not in self.SUPPORTED_OUTCOMES:
            raise OutcomeValidationError("Select a supported food outcome.")

        record = {
            "id": f"outcome_{uuid4().hex}",
            "user_id": user_id,
            "food_id": food_id,
            "outcome": outcome,
        }

        try:
            saved_outcome = self.outcome_repository.record_and_remove_food(record)
        except OutcomeRepositoryError as error:
            raise OutcomeServiceUnavailableError(
                "Unable to record the food outcome right now."
            ) from error

        if not saved_outcome:
            raise OutcomeNotFoundError("This pantry item was not found.")
        return saved_outcome
