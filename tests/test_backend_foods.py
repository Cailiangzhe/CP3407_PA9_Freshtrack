import unittest
from unittest.mock import Mock

from backend.app import create_app


class BackendPantryTests(unittest.TestCase):
    def setUp(self):
        self.user_repository = Mock()
        self.food_repository = Mock()
        self.database = Mock()
        self.app = create_app(
            {
                "TESTING": True,
                "SECRET_KEY": "test-secret",
            },
            user_repository=self.user_repository,
            food_repository=self.food_repository,
            database=self.database,
        )
        self.client = self.app.test_client()

    def sign_in(self, user_id="user_mia"):
        """Create an authenticated Flask session for one test user."""
        with self.client.session_transaction() as active_session:
            active_session["user_id"] = user_id

    @staticmethod
    def food_record(food_id="food_milk", user_id="user_mia"):
        return {
            "id": food_id,
            "userId": user_id,
            "name": "Milk",
            "category": "Dairy",
            "quantity": 1.0,
            "purchaseDate": "2026-07-20",
            "expiryDate": "2026-07-27",
            "price": 3.5,
        }

    @staticmethod
    def food_payload():
        return {
            "name": "Milk",
            "category": "Dairy",
            "quantity": 1,
            "purchaseDate": "2026-07-20",
            "expiryDate": "2026-07-27",
            "price": 3.5,
        }

    def test_pantry_requires_an_authenticated_session(self):
        response = self.client.get("/api/foods")

        self.assertEqual(response.status_code, 401)
        self.food_repository.list_for_user.assert_not_called()

    def test_pantry_list_uses_only_the_session_user_id(self):
        self.sign_in("user_mia")
        self.food_repository.list_for_user.return_value = [self.food_record()]

        response = self.client.get("/api/foods")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.get_json()["foods"]), 1)
        self.food_repository.list_for_user.assert_called_once_with("user_mia")

    def test_create_food_assigns_the_session_user_as_owner(self):
        self.sign_in("user_mia")
        self.food_repository.create.return_value = self.food_record()

        response = self.client.post("/api/foods", json=self.food_payload())

        created_food = self.food_repository.create.call_args.args[0]
        self.assertEqual(response.status_code, 201)
        self.assertEqual(created_food["user_id"], "user_mia")
        self.assertTrue(created_food["id"].startswith("food_"))

    def test_create_food_rejects_an_expiry_date_before_purchase(self):
        self.sign_in()
        payload = self.food_payload()
        payload["expiryDate"] = "2026-07-19"

        response = self.client.post("/api/foods", json=payload)

        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.get_json()["message"], "Expiry date cannot be before purchase date.")
        self.food_repository.create.assert_not_called()

    def test_update_food_scopes_the_change_to_the_session_user(self):
        self.sign_in("user_mia")
        self.food_repository.update.return_value = self.food_record()

        response = self.client.put("/api/foods/food_milk", json=self.food_payload())

        self.assertEqual(response.status_code, 200)
        self.assertEqual(self.food_repository.update.call_args.args[0:2], ("food_milk", "user_mia"))

    def test_delete_food_scopes_the_change_to_the_session_user(self):
        self.sign_in("user_mia")
        self.food_repository.delete.return_value = True

        response = self.client.delete("/api/foods/food_milk")

        self.assertEqual(response.status_code, 200)
        self.food_repository.delete.assert_called_once_with("food_milk", "user_mia")

    def test_missing_or_other_user_food_is_not_disclosed(self):
        self.sign_in("user_mia")
        self.food_repository.update.return_value = None

        response = self.client.put("/api/foods/food_other_user", json=self.food_payload())

        self.assertEqual(response.status_code, 404)
        self.assertEqual(response.get_json()["message"], "This pantry item was not found.")


if __name__ == "__main__":
    unittest.main()
