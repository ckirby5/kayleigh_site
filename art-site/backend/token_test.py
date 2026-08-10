"""
One-off script to generate a test JWT for manually testing require_admin.
Run from the backend/ folder with your venv active:

    python make_test_token.py

Copy the printed token, then in /docs click "Authorize" and paste it in
(FastAPI's Swagger UI will prefix it with "Bearer " automatically), or
add it manually as a header: Authorization: Bearer <token>
"""

from datetime import datetime, timedelta, timezone
from jose import jwt
from app.config import settings

payload = {
    "sub": "admin",
    "exp": datetime.now(timezone.utc) + timedelta(hours=12),
}

token = jwt.encode(payload, settings.jwt_secret, algorithm="HS256")
print(token)