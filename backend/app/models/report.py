from sqlalchemy import Column, Integer, String, DateTime, Text, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base


class Report(Base):
    __tablename__ = "reports"

    id = Column(Integer, primary_key=True, index=True)
    reporter_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    donation_id = Column(Integer, ForeignKey("food_donations.id"), nullable=True)
    reason = Column(String(255), nullable=False)
    description = Column(Text)
    status = Column(String(50), default="open")  # open, investigating, resolved
    resolved_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    resolution_notes = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    resolved_at = Column(DateTime(timezone=True))

    reporter = relationship("User", back_populates="reports", foreign_keys=[reporter_id])
    donation = relationship("FoodDonation", back_populates="reports")
