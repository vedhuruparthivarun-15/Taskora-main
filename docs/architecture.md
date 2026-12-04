# TASKORA – System Architecture

## 1. Overview
Taskora follows a three-layer architecture consisting of the frontend, backend, and database.

## 2. Architecture Layers

### A. Frontend
Technologies: HTML, CSS, JavaScript.

Responsibilities:
- Display user interfaces.
- Handle registration and login forms.
- Display dashboard information.
- Manage projects and tasks.
- Communicate with backend APIs.

### B. Backend
Technology: Python Flask.

Responsibilities:
- Handle API requests.
- Authenticate users.
- Manage projects and tasks.
- Process application logic.
- Communicate with the database.

Backend components:
- Routes: Handle API endpoints.
- Models: Validate and format application data.
- Services: Handle business logic.
- Middleware: Protect authenticated APIs.

### C. Database
Technology: SQLite.

Database file: `database/asana.db`

Tables:
- users
- projects
- tasks

## 3. Application Flow

1. User opens the Taskora website.
2. User registers or logs in.
3. Frontend sends requests to Flask APIs.
4. Backend validates requests and authentication.
5. Backend reads or updates SQLite data.
6. Backend sends responses to the frontend.
7. Frontend displays the updated information.

## 4. Architecture Diagram

```text
             USER
               |
               v
       FRONTEND (HTML/CSS/JS)
               |
               v
        FLASK BACKEND
               |
       +-------+-------+
       |       |       |
     Routes  Services Middleware
       |       |       |
       +-------+-------+
               |
               v
        DATABASE LAYER
               |
               v
         SQLite Database
            asana.db
```

## 5. Security
- Passwords are stored as hashes.
- Authentication tokens protect private APIs.
- Users can access only their own projects and tasks.
- Database queries use parameterized statements.