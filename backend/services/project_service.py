
from database import get_db
from models.project import Project


class ProjectService:

    @staticmethod
    def get_projects(user_id):
        supabase = get_db()

        result = (
            supabase.table("projects")
            .select("*")
            .eq("user_id", user_id)
            .order("created_at", desc=True)
            .execute()
        )

        return result.data

    @staticmethod
    def create_project(user_id, name, description=""):
        name = name.strip()

        valid, message = Project.validate_project(
            name,
            description
        )

        if not valid:
            raise ValueError(message)

        supabase = get_db()

        result = supabase.table("projects").insert({
            "name": name,
            "description": description,
            "user_id": user_id
        }).execute()

        return result.data[0]

    @staticmethod
    def delete_project(user_id, project_id):
        supabase = get_db()

        result = (
            supabase.table("projects")
            .delete()
            .eq("id", project_id)
            .eq("user_id", user_id)
            .execute()
        )

        if not result.data:
            raise ValueError("Project not found")

        return True
