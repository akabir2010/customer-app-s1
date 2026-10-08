# CustomerDesk

A simple customer management application with a React frontend and a FastAPI + PostgreSQL backend. The API uses psycopg with parameterized native SQL; it does not use an ORM.

## Project structure

```
backend/
  main.py
  database.py
  schemas.py
  requirements.txt
  .env
frontend/
  src/
```

## Backend

PostgreSQL must be installed and running. Create the database once:

```sql
CREATE DATABASE customerdb;
```

Set your PostgreSQL credentials in `backend/.env` (use `backend/.env.example` as a template if needed). The `customers` table is created automatically when the API starts.

From the project root, install and start the API:

```powershell
.\backend\.venv\Scripts\python -m pip install -r backend\requirements.txt
.\backend\.venv\Scripts\python -m uvicorn main:app --app-dir backend --reload
```

If you do not already have a virtual environment, create one with `python -m venv backend\.venv` from the project root first. API docs are at http://127.0.0.1:8000/docs.

## Frontend

In a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open the Vite URL shown in the terminal (usually http://localhost:5173). The development server proxies `/api` requests to the backend.

The UI supports customer creation, listing, search, editing, and deletion. First name, last name, and valid email are required.
