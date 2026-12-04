
from flask import Flask, jsonify
from flask_cors import CORS

from config import Config
from database import test_connection

from routes.auth_routes import auth_bp
from routes.project_routes import project_bp
from routes.task_routes import task_bp
from routes.user_routes import user_bp


app = Flask(__name__)

app.config.from_object(Config)

CORS(app)

# Register API routes
app.register_blueprint(auth_bp)
app.register_blueprint(project_bp)
app.register_blueprint(task_bp)
app.register_blueprint(user_bp)


@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "message": "Welcome to Taskora API",
        "status": "Backend is running"
    }), 200


@app.route("/api/health", methods=["GET"])
def health():
    try:
        connected = test_connection()

        if connected:
            return jsonify({
                "status": "success",
                "message": "Taskora backend connected to Supabase"
            }), 200

        return jsonify({
            "status": "error",
            "message": "Supabase connection failed"
        }), 500

    except Exception as error:
        return jsonify({
            "status": "error",
            "message": str(error)
        }), 500


if __name__ == "__main__":
    try:
        print("Starting Taskora backend...")

        app.run(
            host="127.0.0.1",
            port=5000,
            debug=True
        )

    except Exception as error:
        print("Taskora startup failed:", error)
