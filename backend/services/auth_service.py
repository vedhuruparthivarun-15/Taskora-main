
from database import get_db
from models.user import User


class AuthService:

    @staticmethod
    def register(name, email, password):

        valid, message = User.validate_user(
            name,
            email,
            password
        )

        if not valid:
            raise ValueError(message)

        supabase = get_db()

        email = email.strip().lower()

        existing = (
            supabase.table("users")
            .select("id")
            .eq("email", email)
            .execute()
        )

        if existing.data:
            raise ValueError("Email already registered")

        result = supabase.table("users").insert({
            "name": name.strip(),
            "email": email,
            "password_hash": User.hash_password(password)
        }).execute()

        return result.data[0]

    @staticmethod
    def login(email, password):

        supabase = get_db()

        result = (
            supabase.table("users")
            .select("*")
            .eq("email", email.strip().lower())
            .execute()
        )

        if not result.data:
            raise ValueError("Invalid email or password")

        user = result.data[0]

        if not User.verify_password(
            user["password_hash"],
            password
        ):
            raise ValueError("Invalid email or password")

        return user
