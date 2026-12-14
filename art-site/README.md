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
docker run --name art-site-db -e POSTGRES_PASSWORD=devpass -e POSTGRES_DB=art_site -p 5432:5432 -d postgres
```

Or install Postgres natively and update DATABASE_URL in backend/.env to match.

Tables are created automatically on backend startup (init_db in app/db.py) —
swap to Alembic migrations once the schema stabilizes.

## Environment variables

Copy `backend/.env.example` to `backend/.env` and fill in:

- DATABASE_URL — e.g. postgresql+psycopg://postgres:devpass@localhost:5432/art_site
- JWT_SECRET — any long random string
- ADMIN_PASSWORD_HASH — bcrypt hash of the admin password:
  python -c "import bcrypt; print(bcrypt.hashpw(b'YOUR_PASSWORD', bcrypt.gensalt()).decode())"
- CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET — only needed for image uploads

## Status

Home page is live. Gallery and Commission pages are temporarily unavailable. The
admin dashboards are at /login (not linked in the nav).