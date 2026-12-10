from pydantic import BaseModel, field_validator
from typing import Optional, List
from datetime import datetime
from app.models.request import RequestStatus


class DonationSummary(BaseModel):
    """Lightweight donation info nested inside a request."""
    id: int
    title: str
    quantity: int
    quantity_unit: str
    pickup_address: str
    collection_deadline: Optional[datetime] = None
    status: Optional[str] = None

    class Config:
        from_attributes = True


class RequesterSummary(BaseModel):
    """Lightweight requester info."""
    id: int
    email: str
    full_name: Optional[str] = None

    class Config:
        from_attributes = True


class FoodRequestCreate(BaseModel):
    donation_id: int
    quantity_requested: int
    notes: Optional[str] = None
    org_id: Optional[int] = None

    @field_validator("quantity_requested")
    @classmethod
    def validate_quantity(cls, v):
        if v <= 0:
            raise ValueError("Quantity must be greater than 0")
        return v


class FoodRequestUpdate(BaseModel):
    status: Optional[RequestStatus] = None
    notes: Optional[str] = None
    rejection_reason: Optional[str] = None


class FoodRequestResponse(BaseModel):
    id: int
    donation_id: int
    requester_id: int
    org_id: Optional[int] = None
    status: RequestStatus
    notes: Optional[str] = None
    quantity_requested: int
    requested_at: datetime
    approved_at: Optional[datetime] = None
    rejected_at: Optional[datetime] = None
    rejection_reason: Optional[str] = None
    created_at: datetime
    updated_at: Optional[datetime] = None
    donation: Optional[DonationSummary] = None

    class Config:
        from_attributes = True


class FoodRequestListResponse(BaseModel):
    items: List[FoodRequestResponse]
    total: int
    page: int
    page_size: int
    pages: int
