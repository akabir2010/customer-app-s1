# Customer Management App

A simple app to manage customers. You can add, view, edit, and delete customer information.

![Customer App Screenshot](./Customer-app-s1.PNG)

## Before You Start

Make sure you have installed:
- **Python** (download from python.org)
- **Node.js** (download from nodejs.org)
- **PostgreSQL** (download from postgresql.org)

## Step-by-Step Setup

### 1. Set Up the Database

1. Open PostgreSQL (pgAdmin or command line)
2. Create a new database:
   ```
   CREATE DATABASE customerdb;
   ```

### 2. Set Up the Backend (Server)

1. Open a terminal and go to the `backend` folder:
   ```
   cd backend
   ```
2. Create a file named `.env` in this folder with your PostgreSQL username and password:
   ```
   DATABASE_URL=postgresql://username:password@localhost/customerdb
   ```
3. Run these commands one by one:
   ```
   python -m venv .venv
   .venv\Scripts\activate
   pip install -r requirements.txt
   python -m uvicorn main:app --reload
   ```
4. When you see "Application startup complete", the backend is running. You can visit http://127.0.0.1:8000/docs to test the API.

### 3. Set Up the Frontend (Website)

1. Open another terminal in the `frontend` folder
2. Run these commands:
   ```
   npm install
   npm run dev
   ```
3. Open the link shown (usually http://localhost:5173)

## How to Use

- **Add Customer**: Click "Add New" and fill in first name, last name, and email
- **View**: See all customers in the list
- **Edit**: Click the edit button next to a customer
- **Delete**: Click the delete button to remove a customer

## Troubleshooting

- If the backend won't start, make sure PostgreSQL is running
- If npm commands don't work, make sure Node.js is installed (run `node --version` to check)
- If you get a "port already in use" error, another app is using that port. Close other terminals and try again
