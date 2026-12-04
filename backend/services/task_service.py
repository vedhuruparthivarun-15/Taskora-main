
from database import get_db
from models.task import Task


class TaskService:

    @staticmethod
    def get_tasks(user_id):
        supabase = get_db()

        result = (
            supabase.table("tasks")
            .select("*")
            .eq("user_id", user_id)
            .order("created_at", desc=True)
            .execute()
        )

        return result.data

    @staticmethod
    def create_task(user_id, data):
        title = data.get("title", "").strip()
        status = data.get("status", "Pending")

        valid, message = Task.validate_task(title, status)

        if not valid:
            raise ValueError(message)

        project_id = data.get("project_id")

        if not project_id:
            raise ValueError("Project is required")

        supabase = get_db()

        project = (
            supabase.table("projects")
            .select("id")
            .eq("id", project_id)
            .eq("user_id", user_id)
            .execute()
        )

        if not project.data:
            raise ValueError("Project not found")

        task_data = Task.format_task(data)

        task_data["title"] = title
        task_data["user_id"] = user_id
        task_data["project_id"] = project_id

        result = (
            supabase.table("tasks")
            .insert(task_data)
            .execute()
        )

        return result.data[0]

    @staticmethod
    def update_task(user_id, task_id, data):
        allowed_fields = [
            "title",
            "description",
            "status",
            "due_date"
        ]

        update_data = {
            key: data[key]
            for key in allowed_fields
            if key in data
        }

        if not update_data:
            raise ValueError("No valid fields provided")

        if "title" in update_data:
            title = update_data["title"]

            if not isinstance(title, str) or not title.strip():
                raise ValueError("Task title is required")

            update_data["title"] = title.strip()

        if "status" in update_data:
            if update_data["status"] not in Task.VALID_STATUSES:
                raise ValueError("Invalid task status")

        supabase = get_db()

        result = (
            supabase.table("tasks")
            .update(update_data)
            .eq("id", task_id)
            .eq("user_id", user_id)
            .execute()
        )

        if not result.data:
            raise ValueError("Task not found")

        return result.data[0]

    @staticmethod
    def delete_task(user_id, task_id):
        supabase = get_db()

        result = (
            supabase.table("tasks")
            .delete()
            .eq("id", task_id)
            .eq("user_id", user_id)
            .execute()
        )

        if not result.data:
            raise ValueError("Task not found")

        return True
