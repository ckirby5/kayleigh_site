from typing import List, Optional
from pydantic import BaseModel
from datetime import datetime

class ArtworkBase(BaseModel):
    title: str
    description: str | None = None
    image_url: str
    price_cents: int | None = None
    commission_open: bool = False
    tags: Optional[List[str]] = None

class ArtworkCreate(ArtworkBase):
    pass  # nothing extra — client sends exactly the base fields

class ArtworkUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    image_url: Optional[str] = None
    price_cents: Optional[int] = None
    commission_open: Optional[bool] = None
    tags: Optional[List[str]] = None

class ArtworkRead(ArtworkBase):
    id: int
    created_at: datetime