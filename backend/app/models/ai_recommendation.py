from sqlalchemy import Column, Integer, Float, Boolean, DateTime, Text, ForeignKey, String
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base


class AIRecommendation(Base):
    __tablename__ = "ai_recommendations"

    id = Column(Integer, primary_key=True, index=True)
    donation_id = Column(Integer, ForeignKey("food_donations.id"), nullable=False, index=True)
    recipient_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    score = Column(Float, nullable=False)
    location_score = Column(Float, default=0.0)
    category_score = Column(Float, default=0.0)
    quantity_score = Column(Float, default=0.0)
    deadline_score = Column(Float, default=0.0)
    requirement_score = Column(Float, default=0.0)
    explanation = Column(Text)
    was_accepted = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    donation = relationship("FoodDonation", back_populates="recommendations")
