"""
In-App Chat between Donor and Recipient for a food request.
One chat room is created per request (donation_id + request_id).
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from app.models.food import FoodDonation
from app.models.request import FoodRequest
from app.models.chat import ChatRoom, ChatMessage
from app.services.notification_service import create_notification

router = APIRouter(prefix="/chat", tags=["Chat"])


# ── Schemas ───────────────────────────────────────────────────────────────────

class MessageCreate(BaseModel):
    content: str


class MessageResponse(BaseModel):
    id: int
    room_id: int
    sender_id: int
    sender_name: str
    sender_role: str
    content: str
    is_read: bool
    created_at: datetime
    is_mine: bool = False

    class Config:
        from_attributes = True


class RoomResponse(BaseModel):
    id: int
    donation_id: int
    request_id: int
    donor_id: int
    recipient_id: int
    donation_title: str
    other_person_name: str
    other_person_role: str
    unread_count: int
    last_message: Optional[str]
    last_message_time: Optional[datetime]
    created_at: datetime


# ── Get or create chat room ───────────────────────────────────────────────────

@router.post("/rooms/{request_id}", response_model=dict)
def get_or_create_room(
    request_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get existing room or create a new one for this request."""
    req = db.query(FoodRequest).filter(FoodRequest.id == request_id).first()
    if not req:
        raise HTTPException(status_code=404, detail="Request not found")

    donation = db.query(FoodDonation).filter(FoodDonation.id == req.donation_id).first()
    if not donation:
        raise HTTPException(status_code=404, detail="Donation not found")

    # Only donor or recipient of this request can open chat
    if current_user.id not in [donation.donor_id, req.requester_id]:
        raise HTTPException(status_code=403, detail="Not authorized for this chat")

    # Get or create
    room = db.query(ChatRoom).filter(ChatRoom.request_id == request_id).first()
    if not room:
        room = ChatRoom(
            donation_id=donation.id,
            request_id=request_id,
            donor_id=donation.donor_id,
            recipient_id=req.requester_id,
        )
        db.add(room)
        db.commit()
        db.refresh(room)

    # Other person info
    other_id = req.requester_id if current_user.id == donation.donor_id else donation.donor_id
    other = db.query(User).filter(User.id == other_id).first()
    other_name = other.profile.full_name if other and other.profile else "User"

    return {
        "room_id": room.id,
        "donation_id": donation.id,
        "donation_title": donation.title,
        "request_id": request_id,
        "other_person_id": other_id,
        "other_person_name": other_name,
        "other_person_role": other.role.value if other else "user",
    }


# ── Get messages ──────────────────────────────────────────────────────────────

@router.get("/rooms/{room_id}/messages")
def get_messages(
    room_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    room = db.query(ChatRoom).filter(ChatRoom.id == room_id).first()
    if not room:
        raise HTTPException(status_code=404, detail="Chat room not found")

    if current_user.id not in [room.donor_id, room.recipient_id]:
        raise HTTPException(status_code=403, detail="Access denied")

    # Mark messages as read
    db.query(ChatMessage).filter(
        ChatMessage.room_id == room_id,
        ChatMessage.sender_id != current_user.id,
        ChatMessage.is_read == False,
    ).update({"is_read": True})
    db.commit()

    messages = db.query(ChatMessage).filter(
        ChatMessage.room_id == room_id
    ).order_by(ChatMessage.created_at.asc()).all()

    result = []
    for msg in messages:
        sender = db.query(User).filter(User.id == msg.sender_id).first()
        sender_name = sender.profile.full_name if sender and sender.profile else "User"
        result.append({
            "id": msg.id,
            "room_id": msg.room_id,
            "sender_id": msg.sender_id,
            "sender_name": sender_name,
            "sender_role": sender.role.value if sender else "user",
            "content": msg.content,
            "is_read": msg.is_read,
            "created_at": msg.created_at.isoformat(),
            "is_mine": msg.sender_id == current_user.id,
        })
    return {"messages": result, "total": len(result)}


# ── Send message ──────────────────────────────────────────────────────────────

@router.post("/rooms/{room_id}/messages")
def send_message(
    room_id: int,
    payload: MessageCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if not payload.content.strip():
        raise HTTPException(status_code=400, detail="Message cannot be empty")
    if len(payload.content) > 1000:
        raise HTTPException(status_code=400, detail="Message too long (max 1000 chars)")

    room = db.query(ChatRoom).filter(ChatRoom.id == room_id).first()
    if not room:
        raise HTTPException(status_code=404, detail="Chat room not found")

    if current_user.id not in [room.donor_id, room.recipient_id]:
        raise HTTPException(status_code=403, detail="Access denied")

    msg = ChatMessage(
        room_id=room_id,
        sender_id=current_user.id,
        content=payload.content.strip(),
    )
    db.add(msg)
    db.commit()
    db.refresh(msg)

    # Notify the other person
    other_id = room.recipient_id if current_user.id == room.donor_id else room.donor_id
    sender_name = current_user.profile.full_name if current_user.profile else current_user.email
    donation = db.query(FoodDonation).filter(FoodDonation.id == room.donation_id).first()

    create_notification(
        db, other_id,
        title=f"💬 New message from {sender_name}",
        message=f"Re: {donation.title if donation else 'your donation'} — {payload.content[:60]}{'...' if len(payload.content) > 60 else ''}",
        notif_type="info",
        reference_type="chat",
        reference_id=room_id,
    )

    return {
        "id": msg.id,
        "room_id": msg.room_id,
        "sender_id": msg.sender_id,
        "content": msg.content,
        "is_read": msg.is_read,
        "created_at": msg.created_at.isoformat(),
        "is_mine": True,
    }


# ── My chat rooms ─────────────────────────────────────────────────────────────

@router.get("/rooms")
def my_rooms(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get all chat rooms for the current user."""
    from sqlalchemy import or_
    rooms = db.query(ChatRoom).filter(
        or_(ChatRoom.donor_id == current_user.id,
            ChatRoom.recipient_id == current_user.id)
    ).order_by(ChatRoom.created_at.desc()).all()

    result = []
    for room in rooms:
        other_id = room.recipient_id if current_user.id == room.donor_id else room.donor_id
        other = db.query(User).filter(User.id == other_id).first()
        other_name = other.profile.full_name if other and other.profile else "User"
        donation = db.query(FoodDonation).filter(FoodDonation.id == room.donation_id).first()
        unread = db.query(ChatMessage).filter(
            ChatMessage.room_id == room.id,
            ChatMessage.sender_id != current_user.id,
            ChatMessage.is_read == False,
        ).count()
        last_msg = db.query(ChatMessage).filter(
            ChatMessage.room_id == room.id
        ).order_by(ChatMessage.created_at.desc()).first()

        result.append({
            "room_id": room.id,
            "donation_id": room.donation_id,
            "request_id": room.request_id,
            "donation_title": donation.title if donation else "Donation",
            "other_person_name": other_name,
            "other_person_role": other.role.value if other else "user",
            "unread_count": unread,
            "last_message": last_msg.content[:50] if last_msg else None,
            "last_message_time": last_msg.created_at.isoformat() if last_msg else None,
            "created_at": room.created_at.isoformat(),
        })
    return {"rooms": result, "total": len(result)}


# ── Unread count ──────────────────────────────────────────────────────────────

@router.get("/unread")
def unread_count(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    from sqlalchemy import or_
    rooms = db.query(ChatRoom).filter(
        or_(ChatRoom.donor_id == current_user.id,
            ChatRoom.recipient_id == current_user.id)
    ).all()
    room_ids = [r.id for r in rooms]
    count = db.query(ChatMessage).filter(
        ChatMessage.room_id.in_(room_ids),
        ChatMessage.sender_id != current_user.id,
        ChatMessage.is_read == False,
    ).count()
    return {"unread_count": count}
