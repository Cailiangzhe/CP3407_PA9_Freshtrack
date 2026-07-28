import os
import unittest
from unittest.mock import patch

from backend.app import create_app
from backend.config import load_config


class PublicFileSecurityTests(unittest.TestCase):
    """Verify that Flask exposes only approved pages and browser assets."""

    def setUp(self):
        self.app = create_app(
            {
                "TESTING": True,
                "SECRET_KEY": "test-secret",
                "DATABASE_URL": "sqlite+pysqlite:///:memory:",
            }
        )
        self.client = self.app.test_client()

    def test_approved_pages_and_assets_are_available(self):
        for path in (
            "/",
            "/index.html",
            "/register.html",
            "/pantry.html",
            "/dashboard.html",
            "/assets/css/styles.css",
        ):
            with self.subTest(path=path):
                response = self.client.get(path)
                self.assertEqual(response.status_code, 200)
                response.close()

    def test_sensitive_project_files_are_not_public(self):
        for path in (
            "/.env",
            "/README.md",
            "/requirements.txt",
            "/package.json",
            "/run.py",
            "/backend/schema.sql",
            "/tests/test_backend_auth.py",
            "/.git/config",
        ):
            with self.subTest(path=path):
                response = self.client.get(path)
                self.assertEqual(response.status_code, 404)
                response.close()

    def test_admin_page_still_requires_authentication(self):
        response = self.client.get("/admin.html")
        self.assertEqual(response.status_code, 401)
        response.close()


class ProductionConfigTests(unittest.TestCase):
    """Verify production sessions cannot start with unsafe defaults."""

    def test_production_requires_an_explicit_secret_key(self):
        with patch.dict(os.environ, {"FRESHTRACK_ENV": "production"}, clear=True):
            with self.assertRaisesRegex(RuntimeError, "FLASK_SECRET_KEY"):
                load_config()

    def test_production_cookie_security_uses_a_safe_default_and_explicit_override(self):
        environment = {
            "FRESHTRACK_ENV": "production",
            "FLASK_SECRET_KEY": "production-test-secret",
        }
        with patch.dict(os.environ, environment, clear=True):
            config = load_config()

        self.assertEqual(config["SECRET_KEY"], "production-test-secret")
        self.assertTrue(config["SESSION_COOKIE_SECURE"])

        environment["SESSION_COOKIE_SECURE"] = "false"
        with patch.dict(os.environ, environment, clear=True):
            self.assertFalse(load_config()["SESSION_COOKIE_SECURE"])

        environment["SESSION_COOKIE_SECURE"] = "invalid"
        with patch.dict(os.environ, environment, clear=True):
            with self.assertRaisesRegex(RuntimeError, "SESSION_COOKIE_SECURE"):
                load_config()

    def test_development_generates_a_secret_when_one_is_not_configured(self):
        with patch.dict(os.environ, {"FRESHTRACK_ENV": "development"}, clear=True):
            config = load_config()

        self.assertGreaterEqual(len(config["SECRET_KEY"]), 64)
        self.assertFalse(config["SESSION_COOKIE_SECURE"])


if __name__ == "__main__":
    unittest.main()
