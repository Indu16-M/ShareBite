from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from app.models.report import Report
from app.models.food import FoodDonation

router = APIRouter(prefix="/reports", tags=["Reports"])


class ReportCreate(BaseModel):
    donation_id: int
    reason: str
    description: Optional[str] = None


@router.post("/", status_code=201)
def create_report(
    payload: ReportCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    donation = db.query(FoodDonation).filter(FoodDonation.id == payload.donation_id).first()
    if not donation:
        raise HTTPException(status_code=404, detail="Donation not found")
    report = Report(
        reporter_id=current_user.id,
        donation_id=payload.donation_id,
        reason=payload.reason,
        description=payload.description,
    )
    db.add(report)
    db.commit()
    return {"message": "Report submitted successfully"}
