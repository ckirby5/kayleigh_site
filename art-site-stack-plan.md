# Art Portfolio & Commission Site — Build Plan

## 1. Project structure

```
art-site/
├── frontend/                 # React or Angular SPA
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Home.tsx
│   │   │   ├── Gallery.tsx
│   │   │   ├── ArtworkDetail.tsx
│   │   │   ├── Commission.tsx
│   │   │   ├── Social.tsx        # embedded Instagram/Pinterest feed
│   │   │   └── admin/
│   │   │       ├── Login.tsx
│   │   │       ├── Dashboard.tsx
│   │   │       └── UploadArtwork.tsx
│   │   └── components/
│   └── package.json
│
├── backend/                  # FastAPI
│   ├── app/
│   │   ├── main.py               # FastAPI app instance, router includes
│   │   ├── routers/
│   │   │   ├── artwork.py
│   │   │   ├── commissions.py
│   │   │   ├── checkout.py       # Stripe
│   │   │   ├── auth.py           # admin login
│   │   │   └── social.py         # serves cached IG/Pinterest data
│   │   ├── jobs/
│   │   │   ├── sync_instagram.py
│   │   │   ├── sync_pinterest.py
│   │   │   └── refresh_instagram_token.py
│   │   ├── models/
│   │   │   └── models.py         # SQLModel / SQLAlchemy models
│   │   ├── schemas/
│   │   │   └── schemas.py        # Pydantic request/response models
│   │   ├── db.py                 # engine + session setup
│   │   └── dependencies.py       # requireAdmin-style auth dependency
│   ├── requirements.txt
│   └── alembic/                  # DB migrations
│
└── README.md
```

---

## 2. Database schema (Postgres)

```sql
-- Artwork your kid manually uploads
CREATE TABLE artwork (
    id              SERIAL PRIMARY KEY,
    title           TEXT NOT NULL,
    description     TEXT,
    image_url       TEXT NOT NULL,       -- Cloudinary URL
    price_cents     INTEGER,             -- null if not for sale
    commission_open BOOLEAN DEFAULT false,
    tags            TEXT[],
    created_at      TIMESTAMPTZ DEFAULT now()
);

-- Commission requests submitted by visitors
CREATE TABLE commission_requests (
    id              SERIAL PRIMARY KEY,
    customer_name   TEXT NOT NULL,
    customer_email  TEXT NOT NULL,
    description     TEXT NOT NULL,
    reference_image TEXT,                -- optional upload
    status          TEXT DEFAULT 'new',  -- new, quoted, paid, in_progress, done
    stripe_session_id TEXT,
    created_at      TIMESTAMPTZ DEFAULT now()
);

-- Cached Instagram posts (synced hourly)
CREATE TABLE instagram_posts (
    id              TEXT PRIMARY KEY,    -- IG media id
    caption         TEXT,
    media_url       TEXT NOT NULL,
    permalink       TEXT NOT NULL,
    media_type      TEXT,                -- IMAGE, VIDEO, CAROUSEL_ALBUM
    posted_at       TIMESTAMPTZ,
    synced_at       TIMESTAMPTZ DEFAULT now()
);

-- Cached Pinterest pins (synced hourly)
CREATE TABLE pinterest_pins (
    id              TEXT PRIMARY KEY,    -- Pinterest pin id
    title           TEXT,
    image_url       TEXT NOT NULL,
    link            TEXT,
    board_name      TEXT,
    posted_at       TIMESTAMPTZ,
    synced_at       TIMESTAMPTZ DEFAULT now()
);

-- Stored API tokens (single row per platform — this is a one-account site)
CREATE TABLE social_tokens (
    platform        TEXT PRIMARY KEY,    -- 'instagram' or 'pinterest'
    access_token    TEXT NOT NULL,
    refreshed_at    TIMESTAMPTZ DEFAULT now(),
    expires_at      TIMESTAMPTZ
);
```

With FastAPI, define these as **SQLModel** classes (combines SQLAlchemy + Pydantic in one model) in `app/models/models.py`, and use **Alembic** for migrations instead of raw SQL — though the raw SQL above is exactly what those migrations will produce.

---

## 3. API routes (backend)

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/artwork` | list all artwork (public gallery) |
| GET | `/api/artwork/{id}` | single piece detail |
| POST | `/api/artwork` | create new artwork (admin only) |
| PUT | `/api/artwork/{id}` | edit artwork (admin only) |
| DELETE | `/api/artwork/{id}` | remove artwork (admin only) |
| POST | `/api/commissions` | submit a commission request (public) |
| GET | `/api/commissions` | list requests (admin only) |
| PUT | `/api/commissions/{id}` | update status (admin only) |
| POST | `/api/checkout/session` | create Stripe Checkout session for a commission deposit |
| POST | `/api/checkout/webhook` | Stripe webhook — mark commission as paid |
| POST | `/api/auth/login` | admin login → returns JWT |
| GET | `/api/social/instagram` | serve cached IG posts to frontend |
| GET | `/api/social/pinterest` | serve cached Pinterest pins to frontend |

Admin-only routes use a FastAPI **dependency** (`Depends(require_admin)`) that validates a JWT from the `Authorization` header — same concept as Express middleware, just injected per-route instead of applied globally. No need for a full user table — a single hardcoded admin password (hashed with `passlib`, stored in an env var) is enough for a one-person admin.

FastAPI gives you request/response validation for all of these for free via Pydantic schemas in `app/schemas/schemas.py` — malformed requests get rejected with a clear 422 before your route code even runs.

Bonus: visiting `/docs` on your running backend gives you an interactive Swagger UI to test every route above without needing Postman.

---

## 4. Sync jobs (the social integration)

Use **APScheduler** running inside the FastAPI app (simplest option for a single-server deploy) to schedule these on an interval — no separate worker process needed for a site this size.

**`sync_instagram.py`** — runs hourly:
```
1. Read access_token from social_tokens where platform = 'instagram'
2. GET https://graph.instagram.com/me/media
     ?fields=id,caption,media_url,permalink,media_type,timestamp
     &access_token={token}
3. Upsert each post into instagram_posts (via SQLModel session)
4. Log sync time
```

**`sync_pinterest.py`** — same shape, hourly:
```
1. Read access_token from social_tokens where platform = 'pinterest'
2. GET https://api.pinterest.com/v5/pins (paginated)
3. Upsert each pin into pinterest_pins
```

**`refresh_instagram_token.py`** — runs every ~45 days:
```
1. Read current access_token
2. GET https://graph.instagram.com/refresh_access_token
     ?grant_type=ig_refresh_token&access_token={token}
3. Save new token + expiry into social_tokens
```

Use `httpx` (async-native, pairs well with FastAPI) rather than `requests` for these calls, especially since APScheduler jobs can run as async functions directly.

Pinterest tokens are longer-lived and refreshed via standard OAuth refresh token flow — check current expiry when you set it up, since Meta and Pinterest both tweak these periodically.

Frontend never calls Instagram/Pinterest directly — it only hits your own `/api/social/*` routes, which serve from the DB cache. This keeps page loads fast and immune to any third-party API hiccup.

---

## 5. Stripe commission flow

```
1. Visitor submits commission request → stored in commission_requests (status: new)
2. Kid reviews it, sets a price, replies via email with a link
3. That link hits POST /api/checkout/session with the commission_request id + price
4. Backend creates a Stripe Checkout Session (via the stripe Python SDK), returns the hosted checkout URL
5. Visitor pays on Stripe's page
6. Stripe webhook (POST /api/checkout/webhook) fires on success →
   update commission_requests.status = 'paid', store stripe_session_id
```

Stripe Checkout means you never touch raw card data — it's the fastest way to get PCI compliance handled for you. The Stripe Python SDK (`stripe` package) has the same Checkout Session API surface as the Node SDK.

---

## 6. Environment variables (backend `.env`)

```
DATABASE_URL=
JWT_SECRET=
ADMIN_PASSWORD_HASH=
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
INSTAGRAM_APP_ID=
INSTAGRAM_APP_SECRET=
PINTEREST_APP_ID=
PINTEREST_APP_SECRET=
```

Load these with `pydantic-settings` (a `Settings` class) for validated, typed config access throughout the app instead of raw `os.environ` lookups.

---

## 7. Key Python packages

```
fastapi
uvicorn[standard]        # ASGI server
sqlmodel                 # SQLAlchemy + Pydantic models
alembic                  # DB migrations
asyncpg / psycopg        # Postgres driver
apscheduler              # scheduled sync jobs
httpx                    # async HTTP calls to IG/Pinterest APIs
python-jose              # JWT creation/verification
passlib[bcrypt]          # password hashing
stripe                   # Stripe SDK
pydantic-settings        # env var config
cloudinary                # Cloudinary SDK
```

---

## 8. Deployment

| Piece | Where |
|---|---|
| Frontend (React/Angular) | Vercel or Netlify |
| Backend (FastAPI + Uvicorn) | Railway or Render |
| Postgres | Railway/Render managed Postgres |
| Scheduled jobs | APScheduler running in-process with the FastAPI app |
| Images | Cloudinary |
| Payments | Stripe |

Render and Railway both support a `Dockerfile` or direct `uvicorn app.main:app` start command for Python apps — no different from deploying Node in terms of ease.

---

## 9. Suggested build order

1. DB schema (SQLModel models + Alembic migration) + backend CRUD for artwork (no auth yet)
2. Frontend gallery page, pulling from `/api/artwork`
3. Admin login (JWT + passlib) + upload page + Cloudinary integration
4. Commission request form + admin view
5. Stripe Checkout integration
6. Instagram Graph API app registration + one-time OAuth + `sync_instagram` job
7. Pinterest API v5 app registration + one-time OAuth + `sync_pinterest` job
8. Token refresh jobs
9. Polish, deploy, point domain at it
