
import unittest
import sys
import os

sys.path.insert(
    0,
    os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "backend"))
)

from backend.app import app


class TestProjects(unittest.TestCase):

    def setUp(self):
        self.client = app.test_client()

    def test_get_projects_without_token(self):
        response = self.client.get("/api/projects")
        self.assertEqual(response.status_code, 401)

    def test_create_project_without_token(self):
        response = self.client.post(
            "/api/projects",
            json={
                "name": "Test Project",
                "description": "Testing Taskora"
            }
        )
        self.assertEqual(response.status_code, 401)


if __name__ == "__main__":
    unittest.main()
