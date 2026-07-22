import unittest
from unittest.mock import Mock

from werkzeug.security import check_password_hash, generate_password_hash

from backend.app import create_app
from backend.user_repository import RepositoryError


class FakeDatabase:
    """Provides a controllable health result without opening a MySQL connection."""

    def __init__(self, available=True):
        self.available = available

    def ping(self):
        if not self.available:
            raise RuntimeError("MySQL is unavailable")


class BackendAuthenticationTests(unittest.TestCase):
    def setUp(self):
        self.repository = Mock()
        self.database = FakeDatabase()
        self.app = create_app(
            {
                "TESTING": True,
                "SECRET_KEY": "test-secret",
            },
            user_repository=self.repository,
            database=self.database,
        )
        self.client = self.app.test_client()

    def test_registration_hashes_the_password(self):
        self.repository.find_by_email.return_value = None
        self.repository.create.side_effect = lambda user: {
            key: user[key] for key in ("id", "name", "email", "role")
        }

        response = self.client.post(
            "/api/auth/register",
            json={"name": "Mia", "email": "MIA@example.com", "password": "Demo123!"},
        )

        created_user = self.repository.create.call_args.args[0]
        self.assertEqual(response.status_code, 201)
        self.assertEqual(created_user["email"], "mia@example.com")
        self.assertNotEqual(created_user["password_hash"], "Demo123!")
        self.assertTrue(check_password_hash(created_user["password_hash"], "Demo123!"))

    def test_login_creates_a_session_for_valid_credentials(self):
        self.repository.find_by_email.return_value = {
            "id": "user_mia",
            "name": "Mia",
            "email": "mia@example.com",
            "password_hash": generate_password_hash("Demo123!"),
            "role": "user",
        }

        response = self.client.post(
            "/api/auth/login",
            json={"email": "mia@example.com", "password": "Demo123!"},
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.get_json()["user"]["id"], "user_mia")
        with self.client.session_transaction() as active_session:
            self.assertEqual(active_session["user_id"], "user_mia")

    def test_login_rejects_an_incorrect_password_without_a_session(self):
        self.repository.find_by_email.return_value = {
            "id": "user_mia",
            "name": "Mia",
            "email": "mia@example.com",
            "password_hash": generate_password_hash("Demo123!"),
            "role": "user",
        }

        response = self.client.post(
            "/api/auth/login",
            json={"email": "mia@example.com", "password": "WrongPassword"},
        )

        self.assertEqual(response.status_code, 401)
        with self.client.session_transaction() as active_session:
            self.assertNotIn("user_id", active_session)

    def test_login_returns_a_safe_error_when_the_repository_fails(self):
        self.repository.find_by_email.side_effect = RepositoryError("SELECT password_hash FROM users")

        response = self.client.post(
            "/api/auth/login",
            json={"email": "mia@example.com", "password": "Demo123!"},
        )

        body = response.get_json()
        self.assertEqual(response.status_code, 503)
        self.assertEqual(body["message"], "Unable to sign in right now.")
        self.assertNotIn("SELECT", body["message"])

    def test_logout_clears_the_session(self):
        with self.client.session_transaction() as active_session:
            active_session["user_id"] = "user_mia"

        response = self.client.post("/api/auth/logout")

        self.assertEqual(response.status_code, 200)
        with self.client.session_transaction() as active_session:
            self.assertNotIn("user_id", active_session)

    def test_session_returns_the_safe_authenticated_user(self):
        self.repository.find_by_id.return_value = {
            "id": "user_mia",
            "name": "Mia",
            "email": "mia@example.com",
            "password_hash": "not-returned",
            "role": "user",
        }
        with self.client.session_transaction() as active_session:
            active_session["user_id"] = "user_mia"

        response = self.client.get("/api/auth/session")

        body = response.get_json()
        self.assertEqual(response.status_code, 200)
        self.assertTrue(body["authenticated"])
        self.assertEqual(body["user"]["id"], "user_mia")
        self.assertNotIn("password_hash", body["user"])

    def test_health_reports_the_injected_database_status(self):
        response = self.client.get("/api/health")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.get_json(), {"database": "connected", "status": "ok"})


if __name__ == "__main__":
    unittest.main()
