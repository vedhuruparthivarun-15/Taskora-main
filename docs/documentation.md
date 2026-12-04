# TASKORA – Project Documentation

## 1. Project Description
Taskora is a web-based project and task management system that allows users to organize their work, manage projects, and monitor task progress.

## 2. Features

### User Authentication
- User registration.
- User login.
- Secure password hashing.
- Authentication token validation.

### Dashboard
- Display project information.
- Display task statistics.
- Show overall progress.

### Project Management
- Create projects.
- View projects.
- Delete projects.

### Task Management
- Create tasks.
- Update task details.
- Delete tasks.
- Change task status.
- Set task priority and due date.

### Calendar
- Display tasks according to their due dates.

### Analytics
- Display total projects.
- Display total tasks.
- Track completed and pending tasks.
- Monitor project progress.

### User Profile
- View user information.
- Update profile details.

## 3. Database Design

### Users Table
- id
- name
- email
- password
- created_at

### Projects Table
- id
- user_id
- name
- description
- created_at

### Tasks Table
- id
- project_id
- user_id
- title
- description
- status
- priority
- due_date
- created_at

## 4. Task Status
- Pending
- In Progress
- Completed

## 5. Task Priority
- Low
- Medium
- High

## 6. Installation Requirements
- Python
- Flask
- Flask-CORS
- HTML
- CSS
- JavaScript
- SQLite

## 7. Conclusion
Taskora provides an organized and efficient way to manage projects and tasks. It combines frontend technologies, a Flask backend, and an SQLite database to provide a complete project management solution.