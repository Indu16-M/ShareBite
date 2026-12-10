from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
from app.models.volunteer import AssignmentStatus


class VolunteerProfileCreate(BaseModel):
    skills: Optional[str] = None
    availability: Optional[str] = None
    current_lat: Optional[float] = None
    current_lng: Optional[float] = None


class VolunteerProfileUpdate(VolunteerProfileCreate):
    is_available: Optional[bool] = None


class VolunteerResponse(BaseModel):
    id: int
    user_id: int
    skills: Optional[str] = None
    availability: Optional[str] = None
    is_available: bool
    total_deliveries: int
    created_at: datetime

    class Config:
        from_attributes = True


class PickupAssignmentCreate(BaseModel):
    request_id: int
    volunteer_id: int


class PickupAssignmentUpdate(BaseModel):
    status: AssignmentStatus
    notes: Optional[str] = None


class PickupAssignmentResponse(BaseModel):
    id: int
    request_id: int
    volunteer_id: int
    status: AssignmentStatus
    assigned_at: datetime
    pickup_at: Optional[datetime] = None
    delivered_at: Optional[datetime] = None
    notes: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True
