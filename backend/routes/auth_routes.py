
from flask import Blueprint, request, jsonify
from werkzeug.security import generate_password_hash, check_password_hash
from itsdangerous import URLSafeTimedSerializer

from database import get_db
from config import Config

auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")

serializer = URLSafeTimedSerializer(Config.SECRET_KEY)


def generate_token(user_id):
    return serializer.dumps({"user_id": user_id})


@auth_bp.route("/register", methods=["POST"])
def register():
    try:
        data = request.get_json() or {}

        name = data.get("name", "").strip()
        email = data.get("email", "").strip().lower()
        password = data.get("password", "")

        if not name or not email or not password:
            return jsonify({"error": "All fields are required"}), 400

        if len(password) < 6:
            return jsonify({
                "error": "Password must contain at least 6 characters"
            }), 400

        supabase = get_db()

        existing = (
            supabase.table("users")
            .select("id")
            .eq("email", email)
            .execute()
        )

        if existing.data:
            return jsonify({"error": "Email already registered"}), 409

        hashed_password = generate_password_hash(password)

        result = supabase.table("users").insert({
            "name": name,
            "email": email,
            "password_hash": hashed_password
        }).execute()

        user = result.data[0]

        token = generate_token(user["id"])

        return jsonify({
            "message": "Registration successful",
            "token": token,
            "user": {
                "id": user["id"],
                "name": user["name"],
                "email": user["email"]
            }
        }), 201

    except Exception as error:
        return jsonify({"error": str(error)}), 500


@auth_bp.route("/login", methods=["POST"])
def login():
    try:
        data = request.get_json() or {}

        email = data.get("email", "").strip().lower()
        password = data.get("password", "")

        if not email or not password:
            return jsonify({
                "error": "Email and password are required"
            }), 400

        supabase = get_db()

        result = (
            supabase.table("users")
            .select("*")
            .eq("email", email)
            .execute()
        )

        if not result.data:
            return jsonify({
                "error": "Invalid email or password"
            }), 401

        user = result.data[0]

        if not check_password_hash(user["password_hash"], password):
            return jsonify({
                "error": "Invalid email or password"
            }), 401

        token = generate_token(user["id"])

        return jsonify({
            "message": "Login successful",
            "token": token,
            "user": {
                "id": user["id"],
                "name": user["name"],
                "email": user["email"]
            }
        }), 200

    except Exception as error:
        return jsonify({"error": str(error)}), 500
