
import os
from urllib.parse import urlsplit, urlunsplit

from dotenv import load_dotenv
from supabase import create_client, Client


# Project folder: asana-clone
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_DIR = os.path.dirname(BASE_DIR)

ENV_PATH = os.path.join(PROJECT_DIR, ".env")
load_dotenv(ENV_PATH, override=True)


SUPABASE_URL = os.getenv("SUPABASE_URL", "").strip()
SUPABASE_KEY = os.getenv("SUPABASE_KEY", "").strip()


# Remove accidental quotes and trailing slashes
SUPABASE_URL = SUPABASE_URL.strip('"').strip("'").rstrip("/")


def clean_supabase_url(url):
    if not url:
        raise ValueError(
            "SUPABASE_URL is missing from the project root .env file"
        )

    parsed = urlsplit(url)

    if parsed.scheme not in ("http", "https") or not parsed.netloc:
        raise ValueError(
            "SUPABASE_URL is invalid. Copy the Project URL from Supabase."
        )

    # The Supabase Python client adds /rest/v1 itself.
    # Remove it if it was accidentally included in .env.
    path = parsed.path.rstrip("/")

    if path == "/rest/v1":
        path = ""
    elif path:
        raise ValueError(
            "SUPABASE_URL must be the Project URL only, "
            "without extra paths. Current path: " + path
        )

    return urlunsplit((
        parsed.scheme,
        parsed.netloc,
        path,
        "",
        ""
    ))


supabase: Client = None


def get_db():
    global supabase

    if supabase is None:
        if not SUPABASE_KEY:
            raise ValueError(
                "SUPABASE_KEY is missing from the project root .env file"
            )

        cleaned_url = clean_supabase_url(SUPABASE_URL)

        # Safe debug information: does not print the secret key
        print("Supabase URL host:", urlsplit(cleaned_url).netloc)
        print("Supabase URL path:", urlsplit(cleaned_url).path)

        supabase = create_client(cleaned_url, SUPABASE_KEY)

    return supabase


def get_connection():
    return get_db()


def test_connection():
    try:
        db = get_db()

        response = (
            db.table("users")
            .select("id")
            .limit(1)
            .execute()
        )

        print("Supabase query successful!")
        return True

    except Exception as error:
        print("Supabase connection failed:", repr(error))
        return False
