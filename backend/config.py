
import os
from dotenv import load_dotenv

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_DIR = os.path.dirname(BASE_DIR)

# Load .env from the main asana-clone folder
load_dotenv(os.path.join(PROJECT_DIR, ".env"))


class Config:
    SECRET_KEY = os.getenv(
        "SECRET_KEY",
        "taskora-secret-key-change-later"
    )

    SUPABASE_URL = os.getenv("SUPABASE_URL")
    SUPABASE_KEY = os.getenv("SUPABASE_KEY")
