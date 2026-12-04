
from functools import wraps

from flask import request, jsonify
from itsdangerous import URLSafeTimedSerializer, BadSignature, SignatureExpired

from config import Config


serializer = URLSafeTimedSerializer(Config.SECRET_KEY)


def generate_token(user_id):
    return serializer.dumps({
        "user_id": user_id
    })


def verify_token(token):
    try:
        data = serializer.loads(
            token,
            max_age=86400
        )

        return data.get("user_id")

    except (BadSignature, SignatureExpired, KeyError, TypeError):
        return None


def token_required(function):

    @wraps(function)
    def decorated(*args, **kwargs):

        authorization = request.headers.get("Authorization")

        if not authorization:
            return jsonify({
                "error": "Authentication token is missing"
            }), 401

        if not authorization.startswith("Bearer "):
            return jsonify({
                "error": "Invalid authorization format"
            }), 401

        token = authorization.split(" ", 1)[1]

        user_id = verify_token(token)

        if user_id is None:
            return jsonify({
                "error": "Invalid or expired authentication token"
            }), 401

        return function(user_id, *args, **kwargs)

    return decorated
