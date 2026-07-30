from datetime import datetime, timezone
from sqlmodel import SQLModel, Field

class CommissionRequest(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    customer_name: str
    customer_email: str
    description: str
    reference_image_url: str | None = None
    status: str = Field(default="new")  # e.g., pending, in_progress, completed
    stripe_session_id: str | None = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))