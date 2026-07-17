from datetime import datetime, timezone
from sqlmodel import SQLModel, Field
from typing import Optional, List
from sqlalchemy import Column, String
from sqlalchemy.dialects import postgresql


class Artwork(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    title: str
    description: str | None = None
    image_url: str
    price_cents: int | None = None
    commission_open: bool = False
    tags: Optional[List[str]] = Field(default=None, sa_column=Column(postgresql.ARRAY(String())))
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))