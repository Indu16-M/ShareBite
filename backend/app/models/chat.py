from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base


class ChatRoom(Base):
    """One chat room per food request (donor ↔ recipient)."""
    __tablename__ = "chat_rooms"

    id           = Column(Integer, primary_key=True, index=True)
    donation_id  = Column(Integer, ForeignKey("food_donations.id"), nullable=False, index=True)
    request_id   = Column(Integer, ForeignKey("food_requests.id"), nullable=False, index=True)
    donor_id     = Column(Integer, ForeignKey("users.id"), nullable=False)
    recipient_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    created_at   = Column(DateTime(timezone=True), server_default=func.now())

    messages = relationship("ChatMessage", back_populates="room", cascade="all, delete-orphan",
                            order_by="ChatMessage.created_at")


class ChatMessage(Base):
    __tablename__ = "chat_messages"

    id         = Column(Integer, primary_key=True, index=True)
    room_id    = Column(Integer, ForeignKey("chat_rooms.id"), nullable=False, index=True)
    sender_id  = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    content    = Column(Text, nullable=False)
    is_read    = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    room   = relationship("ChatRoom", back_populates="messages")
