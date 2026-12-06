# Odd Stock

A full-stack product inventory manager with a colorful React dashboard and a FastAPI/PostgreSQL backend. Track products, search and sort the catalog, and create, update, or remove inventory entries.

## Features

- Product inventory CRUD backed by PostgreSQL
- Dashboard metrics for product count, units on hand, and listed inventory value
- Search by product ID, name, or description
- Sort by ID, name, price, or quantity
- Responsive React interface
- FastAPI interactive API documentation

## Tech stack

- **Frontend:** React, Axios, Create React App
- **Backend:** Python, FastAPI, SQLAlchemy
- **Database:** PostgreSQL

## Project layout

```text
.
├── main.py                 # FastAPI application and product routes
├── models.py               # Pydantic request model
├── database_models.py      # SQLAlchemy product table
├── databse.py              # PostgreSQL engine and session configuration
├── requirements.txt
└── frontend/
    ├── public/
    └── src/
```

## Prerequisites

- Python 3.10 or later
- Node.js and npm
- PostgreSQL

Create the PostgreSQL database before starting the API. For example, from `psql`:

```sql
CREATE DATABASE my_db;
```

## Run locally (Windows PowerShell)

### 1. Configure and start the backend

From the project root:

```powershell
py -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
$env:DATABASE_URL = "postgresql+psycopg2://postgres:YOUR_URL_ENCODED_PASSWORD@localhost:5432/my_db"
.\.venv\Scripts\python.exe -m uvicorn main:app --reload
```

Replace the username, password, host, port, and database name with your PostgreSQL settings. URL-encode special characters in the password (for example, `@` becomes `%40`). Keep the connection string in your local environment; do not commit real credentials.

The API is available at <http://localhost:8000>, and interactive documentation is at <http://localhost:8000/docs>. On startup, SQLAlchemy creates the product table and the app inserts four sample products if the table is empty.

### 2. Start the frontend

Open a second terminal:

```powershell
Set-Location .\frontend
npm install
npm start
```

Open <http://localhost:3000>. The frontend development server proxies API requests to `http://localhost:8000`.

## API endpoints

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/` | API greeting |
| `GET` | `/products` | List products |
| `GET` | `/product/{id}` | Get a product by ID |
| `POST` | `/product` | Create a product |
| `PUT` | `/product/{id}` | Update a product |
| `DELETE` | `/product/{id}` | Delete a product |

Product request body:

```json
{
  "id": 5,
  "name": "Example product",
  "description": "A sample inventory item",
  "price": 12.5,
  "quantity": 8
}
```

## Build the frontend

```powershell
Set-Location .\frontend
npm run build
```

## Security

- Never commit database credentials, `.env` files, virtual environments, or dependency folders.
- Use a local `DATABASE_URL` environment variable for development.
- Rotate any database password that has previously been placed in source code or shared.
