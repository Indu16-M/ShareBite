from sqlalchemy import Column, Integer, String, Boolean, DateTime, Text, ForeignKey, Enum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import enum
from app.core.database import Base


class RequestStatus(str, enum.Enum):
    pending = "pending"
    approved = "approved"
    rejected = "rejected"
    cancelled = "cancelled"
    collected = "collected"
    completed = "completed"


class FoodRequest(Base):
    __tablename__ = "food_requests"

    id = Column(Integer, primary_key=True, index=True)
    donation_id = Column(Integer, ForeignKey("food_donations.id"), nullable=False, index=True)
    requester_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    org_id = Column(Integer, ForeignKey("organizations.id"), nullable=True)
    status = Column(Enum(RequestStatus), default=RequestStatus.pending, index=True)
    notes = Column(Text)
    quantity_requested = Column(Integer, nullable=False)
    requested_at = Column(DateTime(timezone=True), server_default=func.now())
    approved_at = Column(DateTime(timezone=True))
    rejected_at = Column(DateTime(timezone=True))
    rejection_reason = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    donation = relationship("FoodDonation", back_populates="requests")
    requester = relationship("User", back_populates="requests", foreign_keys=[requester_id])
    organization = relationship("Organization", back_populates="requests")
    pickup_assignments = relationship("PickupAssignment", back_populates="request", cascade="all, delete-orphan")
