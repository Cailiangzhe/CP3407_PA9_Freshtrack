import unittest
from unittest.mock import Mock

from backend.app import create_app


class BackendShoppingTests(unittest.TestCase):
    def setUp(self):
        self.shopping_repository = Mock()
        self.app = create_app(
            {"TESTING": True, "SECRET_KEY": "test-secret"},
            user_repository=Mock(),
            food_repository=Mock(),
            shopping_repository=self.shopping_repository,
            database=Mock(),
        )
        self.client = self.app.test_client()

    def sign_in(self, user_id="user_mia"):
        with self.client.session_transaction() as active_session:
            active_session["user_id"] = user_id

    @staticmethod
    def shopping_item(completed=False):
        return {
            "id": "shop_bread",
            "userId": "user_mia",
            "name": "Bread",
            "completed": completed,
        }

    def test_shopping_list_requires_authentication(self):
        response = self.client.get("/api/shopping-items")

        self.assertEqual(response.status_code, 401)
        self.shopping_repository.list_for_user.assert_not_called()

    def test_shopping_list_uses_the_session_user_id(self):
        self.sign_in()
        self.shopping_repository.list_for_user.return_value = [self.shopping_item()]

        response = self.client.get("/api/shopping-items")

        self.assertEqual(response.status_code, 200)
        self.shopping_repository.list_for_user.assert_called_once_with("user_mia")

    def test_create_shopping_item_trims_the_name_and_assigns_ownership(self):
        self.sign_in()
        self.shopping_repository.create.return_value = self.shopping_item()

        response = self.client.post("/api/shopping-items", json={"name": "  Bread  "})

        created_item = self.shopping_repository.create.call_args.args[0]
        self.assertEqual(response.status_code, 201)
        self.assertEqual(created_item["name"], "Bread")
        self.assertEqual(created_item["user_id"], "user_mia")
        self.assertFalse(created_item["completed"])

    def test_update_shopping_item_requires_a_boolean(self):
        self.sign_in()

        response = self.client.put(
            "/api/shopping-items/shop_bread",
            json={"completed": "false"},
        )

        self.assertEqual(response.status_code, 400)
        self.shopping_repository.update_completed.assert_not_called()

    def test_update_shopping_item_uses_the_session_user_id(self):
        self.sign_in()
        self.shopping_repository.update_completed.return_value = self.shopping_item(True)

        response = self.client.put(
            "/api/shopping-items/shop_bread",
            json={"completed": True},
        )

        self.assertEqual(response.status_code, 200)
        self.shopping_repository.update_completed.assert_called_once_with(
            "shop_bread",
            "user_mia",
            True,
        )

    def test_delete_shopping_item_uses_the_session_user_id(self):
        self.sign_in()
        self.shopping_repository.delete.return_value = True

        response = self.client.delete("/api/shopping-items/shop_bread")

        self.assertEqual(response.status_code, 200)
        self.shopping_repository.delete.assert_called_once_with("shop_bread", "user_mia")


if __name__ == "__main__":
    unittest.main()
