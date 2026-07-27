import json
import unittest
from unittest.mock import Mock

from backend.admin_repository import AdminRepositoryError
from backend.app import create_app


class BackendAdminSupportTests(unittest.TestCase):
    def setUp(self):
        self.user_repository = Mock()
        self.admin_repository = Mock()
        self.app = create_app(
            {"TESTING": True, "SECRET_KEY": "test-secret"},
            user_repository=self.user_repository,
            admin_repository=self.admin_repository,
            database=Mock(),
        )
        self.client = self.app.test_client()

    def sign_in(self, user_id="user_admin"):
        """Create one authenticated Flask session for an admin-route test."""
        with self.client.session_transaction() as active_session:
            active_session["user_id"] = user_id

    @staticmethod
    def user_record(role="admin"):
        return {
            "id": f"user_{role}",
            "name": role.title(),
            "email": f"{role}@example.com",
            "password_hash": "must-never-be-returned",
            "role": role,
        }

    @staticmethod
    def record_snapshot():
        return {
            "users": [
                {
                    "id": "user_admin",
                    "name": "Admin",
                    "email": "admin@example.com",
                    "password_hash": "must-never-be-returned",
                    "role": "admin",
                    "createdAt": "2026-07-27 10:00:00",
                }
            ],
            "foods": [],
            "shoppingItems": [],
            "foodOutcomes": [],
        }

    def test_admin_records_require_authentication(self):
        response = self.client.get("/api/admin/records")

        self.assertEqual(response.status_code, 401)
        self.user_repository.find_by_id.assert_not_called()
        self.admin_repository.get_records.assert_not_called()

    def test_admin_records_reject_an_ordinary_user(self):
        self.sign_in("user_member")
        self.user_repository.find_by_id.return_value = self.user_record("user")

        response = self.client.get("/api/admin/records")

        self.assertEqual(response.status_code, 403)
        self.admin_repository.get_records.assert_not_called()

    def test_admin_records_return_safe_database_data_to_an_admin(self):
        self.sign_in()
        self.user_repository.find_by_id.return_value = self.user_record()
        self.admin_repository.get_records.return_value = self.record_snapshot()

        response = self.client.get("/api/admin/records")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.get_json()["records"]["users"][0]["email"], "admin@example.com")
        self.assertNotIn("password", json.dumps(response.get_json()).lower())
        self.admin_repository.get_records.assert_called_once_with()

    def test_admin_records_return_a_safe_error_when_mysql_fails(self):
        self.sign_in()
        self.user_repository.find_by_id.return_value = self.user_record()
        self.admin_repository.get_records.side_effect = AdminRepositoryError(
            "SELECT password_hash FROM users"
        )

        response = self.client.get("/api/admin/records")

        self.assertEqual(response.status_code, 503)
        self.assertEqual(response.get_json()["message"], "Unable to inspect records right now.")
        self.assertNotIn("select", json.dumps(response.get_json()).lower())

    def test_admin_page_rejects_an_ordinary_user(self):
        self.sign_in("user_member")
        self.user_repository.find_by_id.return_value = self.user_record("user")

        response = self.client.get("/admin.html")

        self.assertEqual(response.status_code, 403)

    def test_admin_page_is_available_to_an_admin(self):
        self.sign_in()
        self.user_repository.find_by_id.return_value = self.user_record()

        response = self.client.get("/admin.html")

        self.assertEqual(response.status_code, 200)
        self.assertIn(b'data-page="admin"', response.data)
        response.close()


if __name__ == "__main__":
    unittest.main()
