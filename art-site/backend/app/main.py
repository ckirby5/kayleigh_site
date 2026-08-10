from fastapi import FastAPI
from app.models import Artwork
from app.db import init_db, get_session, engine
from app.routers import artwork, commission, auth, uploads
from app.cloudinary_config import init_cloudinary
from contextlib import asynccontextmanager


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialize the database tables on startup
    init_db()
    init_cloudinary()
    yield
    # You can add any cleanup code here if needed

app = FastAPI(lifespan=lifespan)

app.include_router(artwork.router)
app.include_router(commission.router)
app.include_router(auth.router)
app.include_router(uploads.router)

@app.get("/")
def read_root():
    return {"message": "Welcome to the Art Site API!"}

@app.get("/api/health")
def read_health():
    return {"status": "healthy"}