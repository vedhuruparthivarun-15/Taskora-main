
from flask import Blueprint, request, jsonify

from database import get_db
from middleware.authentication import token_required

task_bp = Blueprint(
    "tasks",
    __name__,
    url_prefix="/api/tasks"
)


# GET ALL TASKS
@task_bp.route("/", methods=["GET"], strict_slashes=False)
@token_required
def get_tasks(user_id):
    try:
        supabase = get_db()

        result = (
            supabase.table("tasks")
            .select("*")
            .eq("user_id", user_id)
            .order("created_at", desc=True)
            .execute()
        )

        return jsonify({
            "tasks": result.data
        }), 200

    except Exception as error:
        print("Get Tasks Error:", error)
        return jsonify({"error": str(error)}), 500


# CREATE TASK
@task_bp.route("/", methods=["POST"], strict_slashes=False)
@token_required
def create_task(user_id):
    try:
        data = request.get_json() or {}

        title = data.get("title", "").strip()
        description = data.get("description", "").strip()
        project_id = data.get("project_id")
        due_date = data.get("due_date")
        status = data.get("status", "Pending")

        if not title or not project_id:
            return jsonify({
                "error": "Task title and project are required"
            }), 400

        if status not in ["Pending", "In Progress", "Completed"]:
            return jsonify({
                "error": "Invalid task status"
            }), 400

        supabase = get_db()

        project = (
            supabase.table("projects")
            .select("id")
            .eq("id", project_id)
            .eq("user_id", user_id)
            .execute()
        )

        if not project.data:
            return jsonify({
                "error": "Project not found"
            }), 404

        task_data = {
            "title": title,
            "description": description,
            "status": status,
            "project_id": project_id,
            "user_id": user_id
        }

        if due_date:
            task_data["due_date"] = due_date

        result = (
            supabase.table("tasks")
            .insert(task_data)
            .execute()
        )

        return jsonify({
            "message": "Task created successfully",
            "task": result.data[0]
        }), 201

    except Exception as error:
        print("Create Task Error:", error)
        return jsonify({"error": str(error)}), 500


# UPDATE TASK
@task_bp.route("/<int:task_id>", methods=["PUT"])
@token_required
def update_task(user_id, task_id):
    try:
        data = request.get_json() or {}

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
            return jsonify({
                "error": "No valid fields provided"
            }), 400

        if "title" in update_data:
            update_data["title"] = update_data["title"].strip()

            if not update_data["title"]:
                return jsonify({
                    "error": "Task title cannot be empty"
                }), 400

        if "status" in update_data:
            if update_data["status"] not in [
                "Pending",
                "In Progress",
                "Completed"
            ]:
                return jsonify({
                    "error": "Invalid task status"
                }), 400

        supabase = get_db()

        result = (
            supabase.table("tasks")
            .update(update_data)
            .eq("id", task_id)
            .eq("user_id", user_id)
            .execute()
        )

        if not result.data:
            return jsonify({
                "error": "Task not found"
            }), 404

        return jsonify({
            "message": "Task updated successfully",
            "task": result.data[0]
        }), 200

    except Exception as error:
        print("Update Task Error:", error)
        return jsonify({"error": str(error)}), 500


# DELETE TASK
@task_bp.route("/<int:task_id>", methods=["DELETE"])
@token_required
def delete_task(user_id, task_id):
    try:
        supabase = get_db()

        result = (
            supabase.table("tasks")
            .delete()
            .eq("id", task_id)
            .eq("user_id", user_id)
            .execute()
        )

        if not result.data:
            return jsonify({
                "error": "Task not found"
            }), 404

        return jsonify({
            "message": "Task deleted successfully"
        }), 200

    except Exception as error:
        print("Delete Task Error:", error)
        return jsonify({"error": str(error)}), 500
