# Art Portfolio & Commission Site

## Backend (FastAPI)

```
cd backend
python -m venv venv
venv\Scripts\activate        # Windows
pip install -r requirements.txt
copy .env.example .env       # then fill in real values
uvicorn app.main:app --reload --port 8000
```

API docs available at http://localhost:8000/docs once running.

## Frontend (React + Vite)

```
cd frontend
npm install
npm run dev
```

Runs at http://localhost:5173, proxies /api calls to the backend on port 8000.

## Database

Local Postgres via Docker:

```
docker run --name art-site-db -e POSTGRES_PASSWORD=devpass -p 5432:5432 -d postgres
```

Or install Postgres natively and update DATABASE_URL in backend/.env to match.

Tables are created automatically on backend startup (init_db in app/db.py) —
swap to Alembic migrations once the schema stabilizes.
