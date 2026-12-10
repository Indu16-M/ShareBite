from sqlalchemy import Column, Integer, String, Boolean, DateTime, Enum, Float, Text, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import enum
from app.core.database import Base


class UserRole(str, enum.Enum):
    donor = "donor"
    recipient = "recipient"
    ngo = "ngo"
    volunteer = "volunteer"
    admin = "admin"


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    role = Column(Enum(UserRole), nullable=False, default=UserRole.recipient)
    is_active = Column(Boolean, default=True)
    is_verified = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    profile = relationship(
        "UserProfile", back_populates="user",
        uselist=False, cascade="all, delete-orphan"
    )
    donations = relationship(
        "FoodDonation", back_populates="donor", cascade="all, delete-orphan"
    )
    requests = relationship(
        "FoodRequest", back_populates="requester",
        foreign_keys="FoodRequest.requester_id"
    )
    notifications = relationship(
        "Notification", back_populates="user", cascade="all, delete-orphan"
    )
    volunteer = relationship(
        "Volunteer", back_populates="user",
        uselist=False, cascade="all, delete-orphan"
    )
    organization = relationship(
        "Organization", back_populates="user",
        uselist=False, cascade="all, delete-orphan",
        foreign_keys="Organization.user_id"
    )
    reviews_given = relationship(
        "Review", back_populates="reviewer",
        foreign_keys="Review.reviewer_id"
    )
    reports = relationship(
        "Report", back_populates="reporter",
        foreign_keys="Report.reporter_id"
    )


class UserProfile(Base):
    __tablename__ = "user_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    full_name = Column(String(255), nullable=False)
    phone = Column(String(20))
    avatar_url = Column(String(512))
    address = Column(Text)
    latitude = Column(Float)
    longitude = Column(Float)
    city = Column(String(100))
    state = Column(String(100))
    country = Column(String(100), default="India")
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    user = relationship("User", back_populates="profile")
