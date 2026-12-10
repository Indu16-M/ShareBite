from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime
from app.models.organization import OrgStatus


class OrganizationCreate(BaseModel):
    org_name: str
    org_type: Optional[str] = None
    registration_number: Optional[str] = None
    description: Optional[str] = None
    address: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    contact_email: Optional[EmailStr] = None
    contact_phone: Optional[str] = None


class OrganizationUpdate(OrganizationCreate):
    org_name: Optional[str] = None


class OrganizationResponse(BaseModel):
    id: int
    user_id: int
    org_name: str
    org_type: Optional[str] = None
    registration_number: Optional[str] = None
    document_url: Optional[str] = None
    description: Optional[str] = None
    address: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    contact_email: Optional[str] = None
    contact_phone: Optional[str] = None
    status: OrgStatus
    verified_at: Optional[datetime] = None
    created_at: datetime

    class Config:
        from_attributes = True


class OrganizationVerify(BaseModel):
    action: str  # approve / reject
    notes: Optional[str] = None
