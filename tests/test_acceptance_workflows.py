import unittest
from datetime import date

from backend.app import create_app


class FakeDatabase:
    """Provides a healthy database boundary without requiring MySQL in acceptance tests."""

    def ping(self):
        return None


class InMemoryUserRepository:
    """Stores full account records while returning safe registration responses."""

    def __init__(self):
        self.users = {}

    def find_by_email(self, email):
        return next((user.copy() for user in self.users.values() if user["email"] == email), None)

    def find_by_id(self, user_id):
        user = self.users.get(user_id)
        return user.copy() if user else None

    def create(self, user):
        self.users[user["id"]] = user.copy()
        return {key: user[key] for key in ("id", "name", "email", "role")}


class InMemoryFoodRepository:
    """Implements the ownership behaviour used by the MySQL food repository."""

    def __init__(self):
        self.foods = {}

    @staticmethod
    def _to_food(food):
        if not food:
            return None
        return {
            "id": food["id"],
            "userId": food["user_id"],
            "name": food["name"],
            "category": food["category"],
            "quantity": float(food["quantity"]),
            "purchaseDate": food["purchase_date"].isoformat(),
            "expiryDate": food["expiry_date"].isoformat(),
            "price": float(food["price"]),
        }

    def list_for_user(self, user_id):
        owned_foods = [food for food in self.foods.values() if food["user_id"] == user_id]
        sorted_foods = sorted(
            owned_foods,
            key=lambda item: item["expiry_date"],
        )
        return [self._to_food(food) for food in sorted_foods]

    def find_for_user(self, food_id, user_id):
        food = self.foods.get(food_id)
        return self._to_food(food) if food and food["user_id"] == user_id else None

    def create(self, food):
        self.foods[food["id"]] = food.copy()
        return self.find_for_user(food["id"], food["user_id"])

    def update(self, food_id, user_id, food):
        current = self.foods.get(food_id)
        if not current or current["user_id"] != user_id:
            return None
        self.foods[food_id] = {**current, **food}
        return self.find_for_user(food_id, user_id)

    def delete(self, food_id, user_id):
        current = self.foods.get(food_id)
        if not current or current["user_id"] != user_id:
            return False
        del self.foods[food_id]
        return True


class InMemoryShoppingRepository:
    """Implements a private shopping list with completion-state updates."""

    def __init__(self):
        self.items = {}

    @staticmethod
    def _to_item(item):
        if not item:
            return None
        return {
            "id": item["id"],
            "userId": item["user_id"],
            "name": item["name"],
            "completed": bool(item["completed"]),
        }

    def list_for_user(self, user_id):
        return [self._to_item(item) for item in self.items.values() if item["user_id"] == user_id]

    def find_for_user(self, item_id, user_id):
        item = self.items.get(item_id)
        return self._to_item(item) if item and item["user_id"] == user_id else None

    def create(self, item):
        self.items[item["id"]] = item.copy()
        return self.find_for_user(item["id"], item["user_id"])

    def update_completed(self, item_id, user_id, completed):
        item = self.items.get(item_id)
        if not item or item["user_id"] != user_id:
            return None
        item["completed"] = completed
        return self.find_for_user(item_id, user_id)

    def delete(self, item_id, user_id):
        item = self.items.get(item_id)
        if not item or item["user_id"] != user_id:
            return False
        del self.items[item_id]
        return True


class InMemoryOutcomeRepository:
    """Records a food outcome and removes the matching owned pantry item atomically."""

    def __init__(self, food_repository):
        self.food_repository = food_repository
        self.outcomes = {}

    def list_for_user(self, user_id):
        return [
            outcome.copy()
            for outcome in self.outcomes.values()
            if outcome["userId"] == user_id
        ]

    def record_and_remove_food(self, record):
        food = self.food_repository.foods.get(record["food_id"])
        if not food or food["user_id"] != record["user_id"]:
            return None

        outcome = {
            "id": record["id"],
            "userId": record["user_id"],
            "foodId": record["food_id"],
            "foodName": food["name"],
            "outcome": record["outcome"],
            "recordedAt": date.today().isoformat(),
        }
        self.outcomes[outcome["id"]] = outcome
        del self.food_repository.foods[record["food_id"]]
        return outcome.copy()


class InMemoryAdminRepository:
    """Builds an admin snapshot from the same state used by the acceptance journey."""

    def __init__(self, users, foods, shopping, outcomes):
        self.users = users
        self.foods = foods
        self.shopping = shopping
        self.outcomes = outcomes

    def get_records(self):
        return {
            "users": [
                {
                    **user,
                    "createdAt": "2026-07-28T09:00:00",
                }
                for user in self.users.users.values()
            ],
            "foods": [self.foods._to_food(food) for food in self.foods.foods.values()],
            "shoppingItems": [
                self.shopping._to_item(item) for item in self.shopping.items.values()
            ],
            "foodOutcomes": [outcome.copy() for outcome in self.outcomes.outcomes.values()],
        }


class FreshTrackAcceptanceTests(unittest.TestCase):
    """Exercises complete user workflows through the public Flask API."""

    def setUp(self):
        self.users = InMemoryUserRepository()
        self.foods = InMemoryFoodRepository()
        self.shopping = InMemoryShoppingRepository()
        self.outcomes = InMemoryOutcomeRepository(self.foods)
        self.admin = InMemoryAdminRepository(
            self.users,
            self.foods,
            self.shopping,
            self.outcomes,
        )
        self.app = create_app(
            {"TESTING": True, "SECRET_KEY": "acceptance-test-secret"},
            user_repository=self.users,
            food_repository=self.foods,
            shopping_repository=self.shopping,
            outcome_repository=self.outcomes,
            admin_repository=self.admin,
            database=FakeDatabase(),
        )
        self.client = self.app.test_client()

    def register(self, name="Mia", email="mia@example.com"):
        return self.client.post(
            "/api/auth/register",
            json={"name": name, "email": email, "password": "Demo123!"},
        )

    def create_food(self, name="Milk", expiry_date="2026-08-02"):
        return self.client.post(
            "/api/foods",
            json={
                "name": name,
                "category": "Dairy",
                "quantity": 1,
                "purchaseDate": "2026-07-28",
                "expiryDate": expiry_date,
                "price": 3.5,
            },
        )

    def assert_get_status(self, path, expected_status):
        """Check one streamed Flask response and close its file handle."""
        response = self.client.get(path)
        try:
            self.assertEqual(response.status_code, expected_status)
        finally:
            response.close()

    def test_us01_us02_registration_session_login_and_logout(self):
        registration = self.register()

        self.assertEqual(registration.status_code, 201)
        self.assertNotIn("password_hash", registration.get_json()["user"])
        self.assertTrue(self.client.get("/api/auth/session").get_json()["authenticated"])

        self.assertEqual(self.client.post("/api/auth/logout").status_code, 200)
        self.assertFalse(self.client.get("/api/auth/session").get_json()["authenticated"])

        login = self.client.post(
            "/api/auth/login",
            json={"email": "MIA@example.com", "password": "Demo123!"},
        )
        self.assertEqual(login.status_code, 200)
        self.assertEqual(login.get_json()["user"]["email"], "mia@example.com")

    def test_us03_us04_us05_us07_private_pantry_crud_workflow(self):
        self.register()
        created = self.create_food().get_json()["food"]

        pantry = self.client.get("/api/foods").get_json()["foods"]
        self.assertEqual([food["name"] for food in pantry], ["Milk"])

        update = self.client.put(
            f"/api/foods/{created['id']}",
            json={
                "name": "Low-fat Milk",
                "category": "Dairy",
                "quantity": 2,
                "purchaseDate": "2026-07-28",
                "expiryDate": "2026-08-04",
                "price": 4.25,
            },
        )
        self.assertEqual(update.status_code, 200)
        self.assertEqual(update.get_json()["food"]["name"], "Low-fat Milk")

        self.client.post("/api/auth/logout")
        self.register("Noah", "noah@example.com")
        self.assertEqual(self.client.get("/api/foods").get_json()["foods"], [])
        self.assertEqual(
            self.client.delete(f"/api/foods/{created['id']}").status_code,
            404,
        )

    def test_us09_shopping_list_workflow(self):
        self.register()
        created = self.client.post("/api/shopping-items", json={"name": "Eggs"})
        item = created.get_json()["item"]

        self.assertEqual(created.status_code, 201)
        self.assertEqual(self.client.get("/api/shopping-items").get_json()["items"], [item])

        completed = self.client.put(
            f"/api/shopping-items/{item['id']}",
            json={"completed": True},
        )
        self.assertTrue(completed.get_json()["item"]["completed"])
        self.assertEqual(self.client.delete(f"/api/shopping-items/{item['id']}").status_code, 200)
        self.assertEqual(self.client.get("/api/shopping-items").get_json()["items"], [])

    def test_us11_food_outcome_workflow(self):
        self.register()
        food = self.create_food("Spinach").get_json()["food"]

        recorded = self.client.post(
            "/api/food-outcomes",
            json={"foodId": food["id"], "outcome": "Eaten"},
        )

        self.assertEqual(recorded.status_code, 201)
        self.assertEqual(recorded.get_json()["outcome"]["foodName"], "Spinach")
        self.assertEqual(self.client.get("/api/foods").get_json()["foods"], [])
        outcomes = self.client.get("/api/food-outcomes").get_json()["outcomes"]
        self.assertEqual(outcomes[0]["outcome"], "Eaten")

    def test_us15_admin_authorisation_and_safe_snapshot(self):
        registration = self.register()
        user_id = registration.get_json()["user"]["id"]

        self.assertEqual(self.client.get("/api/admin/records").status_code, 403)
        self.users.users[user_id]["role"] = "admin"

        response = self.client.get("/api/admin/records")
        body = response.get_json()
        self.assertEqual(response.status_code, 200)
        self.assertTrue(body["success"])
        self.assertNotIn("password_hash", body["records"]["users"][0])
        self.assert_get_status("/admin.html", 200)

    def test_public_pages_and_security_boundary(self):
        for path in ("/", "/index.html", "/register.html", "/pantry.html", "/dashboard.html"):
            with self.subTest(path=path):
                self.assert_get_status(path, 200)

        self.assert_get_status("/assets/css/styles.css", 200)
        for path in ("/.env", "/README.md", "/backend/schema.sql", "/tests/test_backend_auth.py"):
            with self.subTest(path=path):
                self.assert_get_status(path, 404)


if __name__ == "__main__":
    unittest.main()
