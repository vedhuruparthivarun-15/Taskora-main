
import unittest
import sys
import os

sys.path.insert(
    0,
    os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "backend"))
)

from backend.app import app


class TestTasks(unittest.TestCase):

    def setUp(self):
        self.client = app.test_client()

    def test_get_tasks_without_token(self):
        response = self.client.get("/api/tasks")
        self.assertEqual(response.status_code, 401)

    def test_create_task_without_token(self):
        response = self.client.post(
            "/api/tasks",
            json={
                "project_id": 1,
                "title": "Test Task",
                "description": "Testing task creation"
            }
        )
        self.assertEqual(response.status_code, 401)


if __name__ == "__main__":
    unittest.main()
