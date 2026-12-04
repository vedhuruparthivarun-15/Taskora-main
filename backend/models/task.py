
class Task:

    VALID_STATUSES = [
        "Pending",
        "In Progress",
        "Completed"
    ]

    @staticmethod
    def validate_task(title, status="Pending"):

        if not isinstance(title, str) or not title.strip():
            return False, "Task title is required"

        if len(title.strip()) > 200:
            return False, "Task title cannot exceed 200 characters"

        if status not in Task.VALID_STATUSES:
            return False, "Invalid task status"

        return True, "Valid task details"

    @staticmethod
    def format_task(data):
        return {
            "title": data.get("title", "").strip(),
            "description": data.get("description", ""),
            "status": data.get("status", "Pending"),
            "due_date": data.get("due_date") or None,
            "project_id": data.get("project_id")
        }
