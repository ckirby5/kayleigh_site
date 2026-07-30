from pydantic import BaseModel
from datetime import datetime

class CommissionRequestBase(BaseModel):
    customer_name: str
    customer_email: str
    description: str
    reference_image_url: str | None = None


class CommissionRequestCreate(CommissionRequestBase):
    pass

class CommissionRequestStatusUpdate(BaseModel):
    status: str

class CommissionRequestRead(CommissionRequestBase):
    id: int
    created_at: datetime
    status: str | None = None
    stripe_session_id: str | None = None
