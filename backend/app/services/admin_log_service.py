from sqlalchemy.orm import Session
from app.models.admin_log import AdminLog
from typing import Optional
from fastapi import Request


def log_admin_action(
    db: Session,
    admin_id: int,
    action: str,
    target_type: Optional[str] = None,
    target_id: Optional[int] = None,
    details: Optional[str] = None,
    request: Optional[Request] = None,
):
    ip = None
    if request:
        ip = request.client.host if request.client else None
    entry = AdminLog(
        admin_id=admin_id,
        action=action,
        target_type=target_type,
        target_id=target_id,
        details=details,
        ip_address=ip,
    )
    db.add(entry)
    db.commit()
    return entry
