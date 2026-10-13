from pydantic import BaseModel, Field
from datetime import datetime
from typing import Literal, TypeAlias

CommissionType: TypeAlias = Literal["art", "crochet", "custom_yarn"]

class CommissionRequestBase(BaseModel):
    customer_name: str
    customer_email: str
    description: str
    reference_image_url: str | None = None
    commission_type: CommissionType = Field(default="art")
    shipping_address: str | None = None


class CommissionRequestCreate(CommissionRequestBase):
    pass

class CommissionRequestUpdate(BaseModel):
    status: str | None = None
    quoted_price_cents: int | None = Field(default=None, ge=0)
    notes: str | None = None
    shipping_address: str | None = None
    commission_type: CommissionType | None = None

class CommissionRequestRead(CommissionRequestBase):
    id: int
    created_at: datetime
    status: str | None = None
    stripe_session_id: str | None = None
    quoted_price_cents: int | None = None
    notes: str | None = None
