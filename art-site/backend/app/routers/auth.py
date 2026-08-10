from datetime import datetime, timedelta, timezone
from jose import jwt
import bcrypt
from app.config import settings
from fastapi import APIRouter, Depends, HTTPException
from app.schemas import LoginRequest, LoginResponse

router = APIRouter(prefix="/api/auth", tags=["auth"])

@router.post("/login")
def login(login_data: LoginRequest):
    # Check if the provided password matches the hashed password in settings
    if not bcrypt.checkpw(login_data.password.encode("utf-8"), settings.admin_password_hash.encode("utf-8")):
        raise HTTPException(status_code=401, detail="Invalid password")

    # Create a JWT token with a 12-hour expiration
    payload = {
        "sub": "admin",
        "exp": datetime.now(timezone.utc) + timedelta(hours=12),
    }
    token = jwt.encode(payload, settings.jwt_secret, algorithm="HS256")

    return LoginResponse(access_token=token)
