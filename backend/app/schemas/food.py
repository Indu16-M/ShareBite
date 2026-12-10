from pydantic import BaseModel, field_validator
from typing import Optional, List, Any
from datetime import datetime
from app.models.food import DonationStatus


class FoodCategoryCreate(BaseModel):
    name: str
    description: Optional[str] = None
    icon: Optional[str] = "🍽️"


class FoodCategoryResponse(BaseModel):
    id: int
    name: str
    description: Optional[str] = None
    icon: str
    is_active: bool

    class Config:
        from_attributes = True


class DonorSummary(BaseModel):
    """Lightweight donor info for nested responses."""
    id: int
    email: str
    full_name: Optional[str] = None
    city: Optional[str] = None

    class Config:
        from_attributes = True


class FoodDonationCreate(BaseModel):
    category_id: int
    title: str
    description: Optional[str] = None
    quantity: int
    quantity_unit: str = "servings"
    is_vegetarian: bool = True
    prepared_at: datetime
    collection_deadline: datetime
    pickup_address: str
    pickup_lat: Optional[float] = None
    pickup_lng: Optional[float] = None
    storage_info: Optional[str] = None
    allergens: Optional[str] = None
    handling_instructions: Optional[str] = None

    @field_validator("quantity")
    @classmethod
    def validate_quantity(cls, v):
        if v <= 0:
            raise ValueError("Quantity must be greater than 0")
        return v

    @field_validator("collection_deadline")
    @classmethod
    def validate_deadline(cls, v):
        from datetime import timezone
        if v.tzinfo is None:
            v = v.replace(tzinfo=timezone.utc)
        return v


class FoodDonationUpdate(BaseModel):
    category_id: Optional[int] = None
    title: Optional[str] = None
    description: Optional[str] = None
    quantity: Optional[int] = None
    quantity_unit: Optional[str] = None
    is_vegetarian: Optional[bool] = None
    prepared_at: Optional[datetime] = None
    collection_deadline: Optional[datetime] = None
    pickup_address: Optional[str] = None
    pickup_lat: Optional[float] = None
    pickup_lng: Optional[float] = None
    storage_info: Optional[str] = None
    allergens: Optional[str] = None
    handling_instructions: Optional[str] = None


class FoodDonationResponse(BaseModel):
    id: int
    donor_id: int
    category_id: int
    title: str
    description: Optional[str] = None
    food_image_url: Optional[str] = None
    quantity: int
    quantity_unit: str
    is_vegetarian: bool
    status: DonationStatus
    prepared_at: datetime
    collection_deadline: datetime
    pickup_address: str
    pickup_lat: Optional[float] = None
    pickup_lng: Optional[float] = None
    storage_info: Optional[str] = None
    allergens: Optional[str] = None
    handling_instructions: Optional[str] = None
    is_expired: bool
    created_at: datetime
    updated_at: Optional[datetime] = None
    category: Optional[FoodCategoryResponse] = None

    class Config:
        from_attributes = True


class FoodDonationListResponse(BaseModel):
    items: List[FoodDonationResponse]
    total: int
    page: int
    page_size: int
    pages: int
