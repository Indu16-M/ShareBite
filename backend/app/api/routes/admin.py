from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, case
from app.core.database import get_db
from app.core.dependencies import require_role
from app.models.user import User, UserRole
from app.models.food import FoodDonation, DonationStatus
from app.models.request import FoodRequest, RequestStatus
from app.models.organization import Organization, OrgStatus
from app.models.volunteer import Volunteer, DeliveryRecord
from app.models.admin_log import AdminLog
from app.models.report import Report
from app.services.admin_log_service import log_admin_action
from typing import Optional
import math

router = APIRouter(prefix="/admin", tags=["Administration"])

AdminDep = require_role(UserRole.admin)


@router.get("/stats")
def platform_stats(
    db: Session = Depends(get_db),
    _: User = Depends(AdminDep),
):
    total_users = db.query(User).count()
    total_donors = db.query(User).filter(User.role == UserRole.donor).count()
    total_recipients = db.query(User).filter(User.role == UserRole.recipient).count()
    total_ngos = db.query(User).filter(User.role == UserRole.ngo).count()
    total_volunteers = db.query(User).filter(User.role == UserRole.volunteer).count()
    total_donations = db.query(FoodDonation).count()
    available_donations = db.query(FoodDonation).filter(FoodDonation.status == DonationStatus.available).count()
    completed_donations = db.query(FoodDonation).filter(FoodDonation.status == DonationStatus.completed).count()
    total_requests = db.query(FoodRequest).count()
    pending_requests = db.query(FoodRequest).filter(FoodRequest.status == RequestStatus.pending).count()
    approved_ngos = db.query(Organization).filter(Organization.status == OrgStatus.approved).count()
    pending_ngos = db.query(Organization).filter(Organization.status == OrgStatus.pending).count()
    total_deliveries = db.query(DeliveryRecord).count()
    open_reports = db.query(Report).filter(Report.status == "open").count()

    return {
        "total_users": total_users,
        "total_donors": total_donors,
        "total_recipients": total_recipients,
        "total_ngos": total_ngos,
        "total_volunteers": total_volunteers,
        "total_donations": total_donations,
        "available_donations": available_donations,
        "completed_donations": completed_donations,
        "total_requests": total_requests,
        "pending_requests": pending_requests,
        "approved_ngos": approved_ngos,
        "pending_ngos": pending_ngos,
        "total_deliveries": total_deliveries,
        "open_reports": open_reports,
    }


@router.get("/analytics/donations-by-category")
def donations_by_category(
    db: Session = Depends(get_db),
    _: User = Depends(AdminDep),
):
    from app.models.food import FoodCategory
    result = (
        db.query(FoodCategory.name, func.count(FoodDonation.id).label("count"))
        .join(FoodDonation, FoodDonation.category_id == FoodCategory.id, isouter=True)
        .group_by(FoodCategory.name)
        .all()
    )
    return [{"category": r[0], "count": r[1]} for r in result]


@router.get("/analytics/donations-trend")
def donations_trend(
    db: Session = Depends(get_db),
    _: User = Depends(AdminDep),
):
    from sqlalchemy import extract
    result = (
        db.query(
            extract("month", FoodDonation.created_at).label("month"),
            func.count(FoodDonation.id).label("count"),
        )
        .group_by("month")
        .order_by("month")
        .all()
    )
    months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"]
    return [{"month": months[int(r[0]) - 1], "count": r[1]} for r in result]


@router.get("/users")
def list_all_users(
    page: int = Query(1, ge=1),
    page_size: int = Query(20),
    role: Optional[str] = None,
    search: Optional[str] = None,
    is_active: Optional[bool] = None,
    db: Session = Depends(get_db),
    _: User = Depends(AdminDep),
):
    q = db.query(User)
    if role:
        q = q.filter(User.role == role)
    if is_active is not None:
        q = q.filter(User.is_active == is_active)
    if search:
        q = q.filter(User.email.ilike(f"%{search}%"))
    total = q.count()
    items = q.offset((page - 1) * page_size).limit(page_size).all()
    return {
        "items": [
            {
                "id": u.id,
                "email": u.email,
                "role": u.role.value,
                "is_active": u.is_active,
                "is_verified": u.is_verified,
                "full_name": u.profile.full_name if u.profile else None,
                "created_at": u.created_at.isoformat() if u.created_at else None,
            }
            for u in items
        ],
        "total": total,
        "page": page,
        "pages": math.ceil(total / page_size),
    }


@router.get("/reports")
def list_reports(
    status: Optional[str] = None,
    db: Session = Depends(get_db),
    _: User = Depends(AdminDep),
):
    q = db.query(Report)
    if status:
        q = q.filter(Report.status == status)
    reports = q.order_by(Report.created_at.desc()).all()
    return [
        {
            "id": r.id,
            "reporter_id": r.reporter_id,
            "donation_id": r.donation_id,
            "reason": r.reason,
            "description": r.description,
            "status": r.status,
            "created_at": r.created_at.isoformat(),
        }
        for r in reports
    ]


@router.put("/reports/{report_id}/resolve")
def resolve_report(
    report_id: int,
    resolution_notes: Optional[str] = None,
    admin: User = Depends(AdminDep),
    db: Session = Depends(get_db),
):
    report = db.query(Report).filter(Report.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
    report.status = "resolved"
    report.resolved_by = admin.id
    report.resolution_notes = resolution_notes
    from datetime import datetime, timezone
    report.resolved_at = datetime.now(timezone.utc)
    db.commit()
    log_admin_action(db, admin.id, "resolve_report", "report", report_id, resolution_notes)
    return {"message": "Report resolved"}


@router.get("/audit-logs")
def audit_logs(
    page: int = Query(1, ge=1),
    page_size: int = Query(20),
    db: Session = Depends(get_db),
    _: User = Depends(AdminDep),
):
    q = db.query(AdminLog).order_by(AdminLog.created_at.desc())
    total = q.count()
    logs = q.offset((page - 1) * page_size).limit(page_size).all()
    return {
        "items": [
            {
                "id": l.id,
                "admin_id": l.admin_id,
                "action": l.action,
                "target_type": l.target_type,
                "target_id": l.target_id,
                "details": l.details,
                "ip_address": l.ip_address,
                "created_at": l.created_at.isoformat(),
            }
            for l in logs
        ],
        "total": total,
    }
