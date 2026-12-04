
class Project:

    @staticmethod
    def validate_project(name, description=""):

        if not isinstance(name, str) or not name.strip():
            return False, "Project name is required"

        if len(name.strip()) > 150:
            return False, "Project name cannot exceed 150 characters"

        if not isinstance(description, str):
            return False, "Project description must be text"

        if len(description) > 5000:
            return False, "Project description is too long"

        return True, "Valid project details"

    @staticmethod
    def format_project(data):
        return {
            "name": data.get("name", "").strip(),
            "description": data.get("description", "")
        }
