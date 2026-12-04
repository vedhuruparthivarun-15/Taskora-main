# TASKORA – Project Management System

## About the Project

Taskora is a web-based project and task management application inspired by Asana. It helps users organize projects, manage tasks, monitor deadlines, and track productivity through a simple dashboard.

## Features

- User Registration and Login
- Dashboard
- Project Management
- Task Management
- Task Priorities and Status
- Calendar
- Analytics
- User Profile
- Secure Authentication

## Technologies Used

### Frontend
- HTML
- CSS
- JavaScript

### Backend
- Python
- Flask
- Flask-CORS

### Database
- Supabase PostgreSQL
- Python Supabase Client

## Project Structure

```text
Asana-Clone/
├── frontend/
├── backend/
│   ├── app.py
│   ├── config.py
│   ├── database.py
│   ├── routes/
│   ├── models/
│   ├── services/
│   └── middleware/
├── database/
│   └── asana.db
├── docs/
├── tests/
├── requirements.txt
├── README.md
└── .gitignore
```

## Installation

1. Install Python.
2. Open the project folder in VS Code.
3. Install the required packages:

```bash
python -m pip install -r requirements.txt
```

## Database Configuration

Taskora uses Supabase PostgreSQL.

Configure these environment variables in `backend/.env`:

```env
SECRET_KEY=your_secret_key
SUPABASE_URL=your_supabase_project_url
SUPABASE_KEY=your_supabase_key
```

Never share your Supabase secret or service-role key publicly.

## Running the Backend

Open the terminal inside the backend folder and run:

```bash
python app.py
```

Backend address:

`http://127.0.0.1:5000`

## API Health Check

`http://127.0.0.1:5000/api/health`

## Testing

The project includes tests for:

- Authentication
- Project Management
- Task Management

## Project Objective

The objective of Taskora is to provide an organized platform for managing projects and tasks efficiently.