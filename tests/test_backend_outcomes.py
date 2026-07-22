import unittest
from unittest.mock import Mock

from backend.app import create_app


class BackendOutcomeTests(unittest.TestCase):
    def setUp(self):
        self.outcome_repository = Mock()
        self.app = create_app(
            {"TESTING": True, "SECRET_KEY": "test-secret"},
            user_repository=Mock(),
            food_repository=Mock(),
            shopping_repository=Mock(),
            outcome_repository=self.outcome_repository,
            database=Mock(),
        )
        self.client = self.app.test_client()

    def sign_in(self, user_id="user_mia"):
        with self.client.session_transaction() as active_session:
            active_session["user_id"] = user_id

    @staticmethod
    def outcome_record():
        return {
            "id": "outcome_milk",
            "userId": "user_mia",
            "foodId": None,
            "foodName": "Milk",
            "outcome": "Eaten",
            "recordedAt": "2026-07-22",
        }

    def test_food_outcomes_require_authentication(self):
        response = self.client.get("/api/food-outcomes")

        self.assertEqual(response.status_code, 401)
        self.outcome_repository.list_for_user.assert_not_called()

    def test_outcome_history_uses_the_session_user_id(self):
        self.sign_in()
        self.outcome_repository.list_for_user.return_value = [self.outcome_record()]

        response = self.client.get("/api/food-outcomes")

        self.assertEqual(response.status_code, 200)
        self.outcome_repository.list_for_user.assert_called_once_with("user_mia")

    def test_record_outcome_assigns_the_session_user_id(self):
        self.sign_in()
        self.outcome_repository.record_and_remove_food.return_value = self.outcome_record()

        response = self.client.post(
            "/api/food-outcomes",
            json={"foodId": "food_milk", "outcome": "Eaten"},
        )

        record = self.outcome_repository.record_and_remove_food.call_args.args[0]
        self.assertEqual(response.status_code, 201)
        self.assertEqual(record["user_id"], "user_mia")
        self.assertEqual(record["food_id"], "food_milk")

    def test_record_outcome_rejects_an_unsupported_value(self):
        self.sign_in()

        response = self.client.post(
            "/api/food-outcomes",
            json={"foodId": "food_milk", "outcome": "Unknown"},
        )

        self.assertEqual(response.status_code, 400)
        self.outcome_repository.record_and_remove_food.assert_not_called()

    def test_record_outcome_hides_food_owned_by_another_user(self):
        self.sign_in()
        self.outcome_repository.record_and_remove_food.return_value = None

        response = self.client.post(
            "/api/food-outcomes",
            json={"foodId": "food_other_user", "outcome": "Discarded"},
        )

        self.assertEqual(response.status_code, 404)
        self.assertEqual(response.get_json()["message"], "This pantry item was not found.")


if __name__ == "__main__":
    unittest.main()
