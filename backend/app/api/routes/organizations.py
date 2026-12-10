from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from datetime import datetime, timezone
from app.core.database import get_db
from app.core.dependencies import get_current_user, require_role
from app.models.user import User, UserRole
from app.models.organization import Organization, OrgStatus
from app.schemas.organization import (
    OrganizationCreate,
    OrganizationUpdate,
    OrganizationResponse,
    OrganizationVerify,
)
from app.services.file_service import save_upload
from app.services.admin_log_service import log_admin_action
from typing import List, Optional

router = APIRouter(prefix="/organizations", tags=["Organizations"])


@router.post("/", response_model=OrganizationResponse, status_code=201)
def create_organization(
    payload: OrganizationCreate,
    current_user: User = Depends(require_role(UserRole.ngo)),
    db: Session = Depends(get_db),
):
    existing = db.query(Organization).filter(Organization.user_id == current_user.id).first()
    if existing:
        raise HTTPException(status_code=400, detail="Organization already registered for this account")
    org = Organization(user_id=current_user.id, **payload.model_dump())
    db.add(org)
    db.commit()
    db.refresh(org)
    return org


@router.get("/my", response_model=OrganizationResponse)
def my_organization(
    current_user: User = Depends(require_role(UserRole.ngo)),
    db: Session = Depends(get_db),
):
    org = db.query(Organization).filter(Organization.user_id == current_user.id).first()
    if not org:
        raise HTTPException(status_code=404, detail="No organization found")
    return org


@router.put("/my", response_model=OrganizationResponse)
def update_organization(
    payload: OrganizationUpdate,
    current_user: User = Depends(require_role(UserRole.ngo)),
    db: Session = Depends(get_db),
):
    org = db.query(Organization).filter(Organization.user_id == current_user.id).first()
    if not org:
        raise HTTPException(status_code=404, detail="Organization not found")
    for field, value in payload.model_dump(exclude_none=True).items():
        setattr(org, field, value)
    db.commit()
    db.refresh(org)
    return org


@router.post("/my/document")
async def upload_document(
    file: UploadFile = File(...),
    current_user: User = Depends(require_role(UserRole.ngo)),
    db: Session = Depends(get_db),
):
    org = db.query(Organization).filter(Organization.user_id == current_user.id).first()
    if not org:
        raise HTTPException(status_code=404, detail="Organization not found")
    url = await save_upload(file, subfolder="org_docs")
    org.document_url = url
    db.commit()
    return {"document_url": url}


@router.get("/", response_model=List[OrganizationResponse])
def list_organizations(
    status: Optional[str] = None,
    db: Session = Depends(get_db),
    _: User = Depends(require_role(UserRole.admin)),
):
    q = db.query(Organization)
    if status:
        q = q.filter(Organization.status == status)
    return q.all()


@router.put("/{org_id}/verify", response_model=OrganizationResponse)
def verify_organization(
    org_id: int,
    payload: OrganizationVerify,
    admin: User = Depends(require_role(UserRole.admin)),
    db: Session = Depends(get_db),
):
    org = db.query(Organization).filter(Organization.id == org_id).first()
    if not org:
        raise HTTPException(status_code=404, detail="Organization not found")
    if payload.action == "approve":
        org.status = OrgStatus.approved
        org.verified_at = datetime.now(timezone.utc)
        org.verified_by = admin.id
    elif payload.action == "reject":
        org.status = OrgStatus.rejected
    else:
        raise HTTPException(status_code=400, detail="Action must be 'approve' or 'reject'")
    db.commit()
    db.refresh(org)
    log_admin_action(
        db, admin.id, f"org_{payload.action}",
        target_type="organization", target_id=org.id,
        details=payload.notes,
    )
    return org
