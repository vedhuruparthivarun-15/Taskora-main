from flask import Blueprint, jsonify
from database import get_db
from middleware.authentication import token_required

analytics_bp = Blueprint(
    "analytics",
    __name__,
    url_prefix="/api/analytics"
)


@analytics_bp.route("/summary", methods=["GET"])
@token_required
def get_summary(user_id):
    try:
        supabase = get_db()

        projects = (
            supabase.table("projects")
            .select("id", count="exact")
            .eq("user_id", user_id)
            .execute()
        )

        tasks = (
            supabase.table("tasks")
            .select("id, status")
            .eq("user_id", user_id)
            .execute()
        )

        task_list = tasks.data or []

        total_tasks = len(task_list)
        completed_tasks = sum(
            1 for task in task_list
            if task["status"] == "Completed"
        )

        pending_tasks = sum(
            1 for task in task_list
            if task["status"] == "Pending"
        )

        in_progress_tasks = sum(
            1 for task in task_list
            if task["status"] == "In Progress"
        )

        completion_rate = (
            round((completed_tasks / total_tasks) * 100, 2)
            if total_tasks > 0 else 0
        )

        return jsonify({
            "total_projects": projects.count or 0,
            "total_tasks": total_tasks,
            "completed_tasks": completed_tasks,
            "pending_tasks": pending_tasks,
            "in_progress_tasks": in_progress_tasks,
            "completion_rate": completion_rate
        }), 200

    except Exception as error:
        return jsonify({"error": str(error)}), 500