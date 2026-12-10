from sqlalchemy import Column, Integer, String, Boolean, DateTime, Float, Text, ForeignKey, Enum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import enum
from app.core.database import Base


class AssignmentStatus(str, enum.Enum):
    assigned = "assigned"
    accepted = "accepted"
    pickup_in_progress = "pickup_in_progress"
    collected = "collected"
    delivering = "delivering"
    delivered = "delivered"
    cancelled = "cancelled"


class Volunteer(Base):
    __tablename__ = "volunteers"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, unique=True, index=True)
    skills = Column(Text)
    availability = Column(String(255))
    current_lat = Column(Float)
    current_lng = Column(Float)
    is_available = Column(Boolean, default=True)
    total_deliveries = Column(Integer, default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    user = relationship("User", back_populates="volunteer")
    assignments = relationship("PickupAssignment", back_populates="volunteer")


class PickupAssignment(Base):
    __tablename__ = "pickup_assignments"

    id = Column(Integer, primary_key=True, index=True)
    request_id = Column(Integer, ForeignKey("food_requests.id"), nullable=False, index=True)
    volunteer_id = Column(Integer, ForeignKey("volunteers.id"), nullable=False, index=True)
    status = Column(Enum(AssignmentStatus), default=AssignmentStatus.assigned)
    assigned_at = Column(DateTime(timezone=True), server_default=func.now())
    pickup_at = Column(DateTime(timezone=True))
    delivered_at = Column(DateTime(timezone=True))
    notes = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    request = relationship("FoodRequest", back_populates="pickup_assignments")
    volunteer = relationship("Volunteer", back_populates="assignments")
    delivery_record = relationship("DeliveryRecord", back_populates="assignment", uselist=False)


class DeliveryRecord(Base):
    __tablename__ = "delivery_records"

    id = Column(Integer, primary_key=True, index=True)
    assignment_id = Column(Integer, ForeignKey("pickup_assignments.id"), nullable=False)
    donation_id = Column(Integer, ForeignKey("food_donations.id"), nullable=False)
    donor_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    recipient_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    volunteer_id = Column(Integer, ForeignKey("volunteers.id"), nullable=True)
    collected_at = Column(DateTime(timezone=True))
    delivered_at = Column(DateTime(timezone=True))
    proof_image_url = Column(String(512))
    status = Column(String(50), default="pending")
    notes = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    assignment = relationship("PickupAssignment", back_populates="delivery_record")
    donation = relationship("FoodDonation", back_populates="delivery_records")
