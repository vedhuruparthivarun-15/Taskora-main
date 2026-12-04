
from werkzeug.security import generate_password_hash, check_password_hash


class User:

    @staticmethod
    def hash_password(password):
        return generate_password_hash(password)

    @staticmethod
    def verify_password(hashed_password, password):
        return check_password_hash(hashed_password, password)

    @staticmethod
    def validate_user(name, email, password):

        if not isinstance(name, str) or not name.strip():
            return False, "Name is required"

        if not isinstance(email, str) or "@" not in email:
            return False, "Valid email is required"

        if not isinstance(password, str) or len(password) < 6:
            return False, "Password must contain at least 6 characters"

        return True, "Valid user details"
