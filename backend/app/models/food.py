from sqlalchemy import Column, Integer, String, Boolean, DateTime, Float, Text, ForeignKey, Enum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import enum
from app.core.database import Base


class DonationStatus(str, enum.Enum):
    available = "available"
    requested = "requested"
    approved = "approved"
    rejected = "rejected"
    assigned = "assigned"
    pickup_in_progress = "pickup_in_progress"
    collected = "collected"
    delivered = "delivered"
    completed = "completed"
    expired = "expired"
    cancelled = "cancelled"


class FoodCategory(Base):
    __tablename__ = "food_categories"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True, nullable=False)
    description = Column(Text)
    icon = Column(String(50), default="🍽️")
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    donations = relationship("FoodDonation", back_populates="category")


class FoodDonation(Base):
    __tablename__ = "food_donations"

    id = Column(Integer, primary_key=True, index=True)
    donor_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    category_id = Column(Integer, ForeignKey("food_categories.id"), nullable=False)
    title = Column(String(255), nullable=False)
    description = Column(Text)
    food_image_url = Column(String(512))
    quantity = Column(Integer, nullable=False)
    quantity_unit = Column(String(50), default="servings")
    is_vegetarian = Column(Boolean, default=True)
    status = Column(Enum(DonationStatus), default=DonationStatus.available, index=True)
    prepared_at = Column(DateTime(timezone=True), nullable=False)
    collection_deadline = Column(DateTime(timezone=True), nullable=False)
    pickup_address = Column(Text, nullable=False)
    pickup_lat = Column(Float)
    pickup_lng = Column(Float)
    storage_info = Column(Text)
    allergens = Column(String(512))
    handling_instructions = Column(Text)
    is_expired = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    donor = relationship("User", back_populates="donations")
    category = relationship("FoodCategory", back_populates="donations")
    requests = relationship("FoodRequest", back_populates="donation", cascade="all, delete-orphan")
    recommendations = relationship("AIRecommendation", back_populates="donation", cascade="all, delete-orphan")
    delivery_records = relationship("DeliveryRecord", back_populates="donation")
    reports = relationship("Report", back_populates="donation")
