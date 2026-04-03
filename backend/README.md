# Backend - Task Management API

A minimal FastAPI backend for task management with authentication, tasks, comments, and analytics.

## Setup

1. Create a Python virtual environment:
   ```bash
   python -m venv .venv
   .\.venv\Scripts\activate
   ```
2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Run the app:
   ```bash
   uvicorn src.main:app --reload
   ```

## Features

- JWT authentication
- Task CRUD
- Comments per task
- Simple analytics endpoint
- SQLite database
