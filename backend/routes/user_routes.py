
from flask import Blueprint, request, jsonify

from database import get_db
from middleware.authentication import token_required

user_bp = Blueprint("users", __name__, url_prefix="/api/users")


@user_bp.route("/me", methods=["GET"])
@token_required
def get_profile(user_id):
    try:
        supabase = get_db()

        result = (
            supabase.table("users")
            .select("id, name, email, created_at")
            .eq("id", user_id)
            .execute()
        )

        if not result.data:
            return jsonify({"error": "User not found"}), 404

        return jsonify({
            "user": result.data[0]
        }), 200

    except Exception as error:
        return jsonify({"error": str(error)}), 500


@user_bp.route("/me", methods=["PUT"])
@token_required
def update_profile(user_id):
    try:
        data = request.get_json() or {}

        name = data.get("name", "").strip()

        if not name:
            return jsonify({
                "error": "Name is required"
            }), 400

        supabase = get_db()

        result = (
            supabase.table("users")
            .update({"name": name})
            .eq("id", user_id)
            .execute()
        )

        if not result.data:
            return jsonify({
                "error": "User not found"
            }), 404

        user = result.data[0]

        return jsonify({
            "message": "Profile updated successfully",
            "user": {
                "id": user["id"],
                "name": user["name"],
                "email": user["email"]
            }
        }), 200

    except Exception as error:
        return jsonify({"error": str(error)}), 500
