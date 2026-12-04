
import unittest
import sys
import os

sys.path.insert(
    0,
    os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "backend"))
)

from backend.app import app


class TestAuthentication(unittest.TestCase):

    def setUp(self):
        self.client = app.test_client()

    def test_home(self):
        response = self.client.get("/")
        self.assertEqual(response.status_code, 200)

    def test_register_missing_fields(self):
        response = self.client.post(
            "/api/auth/register",
            json={}
        )
        self.assertEqual(response.status_code, 400)

    def test_login_missing_fields(self):
        response = self.client.post(
            "/api/auth/login",
            json={}
        )
        self.assertEqual(response.status_code, 400)


if __name__ == "__main__":
    unittest.main()
