
from flask import Blueprint, request, jsonify

from database import get_db
from middleware.authentication import token_required

project_bp = Blueprint(
    "projects",
    __name__,
    url_prefix="/api/projects"
)


# GET ALL PROJECTS
@project_bp.route("/", methods=["GET"], strict_slashes=False)
@token_required
def get_projects(user_id):
    try:
        supabase = get_db()

        result = (
            supabase.table("projects")
            .select("*")
            .eq("user_id", user_id)
            .order("created_at", desc=True)
            .execute()
        )

        return jsonify({
            "projects": result.data
        }), 200

    except Exception as error:
        return jsonify({"error": str(error)}), 500


# CREATE PROJECT
@project_bp.route("/", methods=["POST"], strict_slashes=False)
@token_required
def create_project(user_id):
    try:
        data = request.get_json() or {}

        name = data.get("name", "").strip()
        description = data.get("description", "").strip()

        if not name:
            return jsonify({
                "error": "Project name is required"
            }), 400

        supabase = get_db()

        result = supabase.table("projects").insert({
            "user_id": user_id,
            "name": name,
            "description": description
        }).execute()

        return jsonify({
            "message": "Project created successfully",
            "project": result.data[0]
        }), 201

    except Exception as error:
        print("Create Project Error:", error)

        return jsonify({
            "error": str(error)
        }), 500


# UPDATE PROJECT
@project_bp.route("/<int:project_id>", methods=["PUT"])
@token_required
def update_project(user_id, project_id):
    try:
        data = request.get_json() or {}

        name = data.get("name", "").strip()
        description = data.get("description", "").strip()

        if not name:
            return jsonify({
                "error": "Project name is required"
            }), 400

        supabase = get_db()

        result = (
            supabase.table("projects")
            .update({
                "name": name,
                "description": description
            })
            .eq("id", project_id)
            .eq("user_id", user_id)
            .execute()
        )

        if not result.data:
            return jsonify({
                "error": "Project not found"
            }), 404

        return jsonify({
            "message": "Project updated successfully",
            "project": result.data[0]
        }), 200

    except Exception as error:
        print("Update Project Error:", error)

        return jsonify({
            "error": str(error)
        }), 500


# DELETE PROJECT
@project_bp.route("/<int:project_id>", methods=["DELETE"])
@token_required
def delete_project(user_id, project_id):
    try:
        supabase = get_db()

        result = (
            supabase.table("projects")
            .delete()
            .eq("id", project_id)
            .eq("user_id", user_id)
            .execute()
        )

        if not result.data:
            return jsonify({
                "error": "Project not found"
            }), 404

        return jsonify({
            "message": "Project deleted successfully"
        }), 200

    except Exception as error:
        print("Delete Project Error:", error)

        return jsonify({
            "error": str(error)
        }), 500
