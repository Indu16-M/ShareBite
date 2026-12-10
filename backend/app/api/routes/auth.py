from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks
from sqlalchemy.orm import Session
from datetime import timedelta, datetime, timezone
from pydantic import BaseModel, EmailStr
import random
import re
import smtplib
import logging
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText

from app.core.database import get_db
from app.core.security import (
    get_password_hash, verify_password,
    create_access_token, create_refresh_token, decode_token,
)
from app.core.config import settings
from app.core.dependencies import get_current_user
from app.models.user import User, UserProfile, UserRole
from app.models.otp import OTPCode
from app.schemas.user import (
    UserCreate, UserLogin, TokenResponse, UserResponse, PasswordChange,
)

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/auth", tags=["Authentication"])


# ── Register ──────────────────────────────────────────────────────────────────

@router.post("/register", response_model=TokenResponse, status_code=201)
def register(payload: UserCreate, db: Session = Depends(get_db)):
    if db.query(User).filter(User.email == payload.email).first():
        raise HTTPException(status_code=400, detail="Email already registered")
    user = User(
        email=payload.email,
        password_hash=get_password_hash(payload.password),
        role=payload.role, is_active=True, is_verified=False,
    )
    db.add(user); db.flush()
    db.add(UserProfile(
        user_id=user.id, full_name=payload.full_name,
        phone=payload.phone, city=payload.city, state=payload.state,
    ))
    db.commit(); db.refresh(user)
    return TokenResponse(
        access_token=create_access_token({"sub": str(user.id), "role": user.role.value}),
        refresh_token=create_refresh_token({"sub": str(user.id)}),
        user=user,
    )


# ── Login ─────────────────────────────────────────────────────────────────────

@router.post("/login", response_model=TokenResponse)
def login(payload: UserLogin, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == payload.email).first()
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    if not user.is_active:
        raise HTTPException(status_code=403, detail="Account is deactivated")
    return TokenResponse(
        access_token=create_access_token({"sub": str(user.id), "role": user.role.value}),
        refresh_token=create_refresh_token({"sub": str(user.id)}),
        user=user,
    )


# ── Refresh ───────────────────────────────────────────────────────────────────

@router.post("/refresh", response_model=TokenResponse)
def refresh_token(token: str, db: Session = Depends(get_db)):
    payload = decode_token(token)
    if not payload or payload.get("type") != "refresh":
        raise HTTPException(status_code=401, detail="Invalid refresh token")
    user = db.query(User).filter(User.id == int(payload["sub"])).first()
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return TokenResponse(
        access_token=create_access_token({"sub": str(user.id), "role": user.role.value}),
        refresh_token=create_refresh_token({"sub": str(user.id)}),
        user=user,
    )


# ── Me ────────────────────────────────────────────────────────────────────────

@router.get("/me", response_model=UserResponse)
def get_me(current_user: User = Depends(get_current_user)):
    return current_user


# ── Change Password ───────────────────────────────────────────────────────────

@router.put("/change-password")
def change_password(
    payload: PasswordChange,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if not verify_password(payload.current_password, current_user.password_hash):
        raise HTTPException(status_code=400, detail="Current password is incorrect")
    current_user.password_hash = get_password_hash(payload.new_password)
    db.commit()
    return {"message": "Password updated successfully"}


# ── FORGOT PASSWORD — Send OTP ────────────────────────────────────────────────

class ForgotPasswordRequest(BaseModel):
    email: EmailStr


@router.post("/forgot-password")
def forgot_password(
    payload: ForgotPasswordRequest,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
):
    """Send a 6-digit OTP to the user's email."""
    user = db.query(User).filter(User.email == payload.email).first()

    # Always return success to prevent email enumeration
    if not user:
        return {"message": "If that email is registered, an OTP has been sent."}

    # Generate 6-digit OTP
    otp_code = str(random.randint(100000, 999999))
    expires  = datetime.now(timezone.utc) + timedelta(minutes=10)

    # Invalidate any previous unused OTPs for this user
    db.query(OTPCode).filter(
        OTPCode.user_id == user.id,
        OTPCode.is_used == False,
    ).update({"is_used": True})

    # Save new OTP
    otp = OTPCode(user_id=user.id, code=otp_code, expires_at=expires)
    db.add(otp)
    db.commit()

    name = user.profile.full_name if user.profile else "User"
    background_tasks.add_task(_send_otp_email, user.email, name, otp_code)
    logger.info(f"[OTP] Code for {user.email}: {otp_code}")

    return {"message": "If that email is registered, an OTP has been sent."}


# ── VERIFY OTP ────────────────────────────────────────────────────────────────

class VerifyOTPRequest(BaseModel):
    email: EmailStr
    otp: str


@router.post("/verify-otp")
def verify_otp(payload: VerifyOTPRequest, db: Session = Depends(get_db)):
    """Verify the OTP. Returns a short-lived reset token on success."""
    user = db.query(User).filter(User.email == payload.email).first()
    if not user:
        raise HTTPException(status_code=400, detail="Invalid OTP")

    now = datetime.now(timezone.utc)
    otp = db.query(OTPCode).filter(
        OTPCode.user_id == user.id,
        OTPCode.code    == payload.otp.strip(),
        OTPCode.is_used == False,
        OTPCode.expires_at > now,
    ).first()

    if not otp:
        raise HTTPException(
            status_code=400,
            detail="Invalid or expired OTP. Please request a new one."
        )

    # Mark OTP as used
    otp.is_used = True
    db.commit()

    # Issue a 10-minute reset token
    reset_token = create_access_token(
        data={"sub": str(user.id), "type": "password_reset"},
        expires_delta=timedelta(minutes=10),
    )
    return {"reset_token": reset_token, "message": "OTP verified successfully"}


# ── RESET PASSWORD ────────────────────────────────────────────────────────────

class ResetPasswordRequest(BaseModel):
    reset_token: str
    new_password: str


@router.post("/reset-password")
def reset_password(payload: ResetPasswordRequest, db: Session = Depends(get_db)):
    """Use the reset token to set a new password."""
    decoded = decode_token(payload.reset_token)
    if not decoded or decoded.get("type") != "password_reset":
        raise HTTPException(status_code=400, detail="Invalid or expired reset token.")

    user = db.query(User).filter(User.id == int(decoded["sub"])).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found.")

    pwd = payload.new_password
    if len(pwd) < 8:
        raise HTTPException(status_code=422, detail="Password must be at least 8 characters.")
    if not re.search(r"[A-Z]", pwd):
        raise HTTPException(status_code=422, detail="Password must contain an uppercase letter.")
    if not re.search(r"[0-9]", pwd):
        raise HTTPException(status_code=422, detail="Password must contain a number.")

    user.password_hash = get_password_hash(pwd)
    db.commit()
    return {"message": "Password reset successfully. You can now log in."}


# ── Email helper ──────────────────────────────────────────────────────────────

def _send_otp_email(to_email: str, name: str, otp: str):
    if not settings.SMTP_USER or not settings.SMTP_PASSWORD:
        logger.info(f"[DEV] OTP for {to_email}: {otp}")
        return
    try:
        msg = MIMEMultipart("alternative")
        msg["Subject"] = f"{otp} is your ShareBite password reset code"
        msg["From"]    = f"{settings.FROM_NAME} <{settings.FROM_EMAIL}>"
        msg["To"]      = to_email

        html = f"""
        <html><body style="font-family:sans-serif;color:#202B26;background:#F6F9F7;margin:0;padding:0;">
          <div style="max-width:480px;margin:32px auto;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 2px 16px rgba(0,0,0,0.08);">
            <div style="background:#168B52;padding:28px 32px;text-align:center;">
              <span style="color:white;font-size:28px;font-weight:bold;letter-spacing:1px;">ShareBite</span>
            </div>
            <div style="padding:32px;">
              <p style="font-size:16px;margin:0 0 8px;">Hi <strong>{name}</strong>,</p>
              <p style="color:#555;margin:0 0 24px;">
                Use the OTP below to reset your ShareBite password.<br>
                It expires in <strong>10 minutes</strong>.
              </p>
              <div style="text-align:center;margin:32px 0;">
                <div style="display:inline-block;background:#E9F7EF;border:2px dashed #168B52;
                            border-radius:12px;padding:20px 48px;">
                  <span style="font-size:40px;font-weight:bold;letter-spacing:12px;
                               color:#168B52;font-family:monospace;">{otp}</span>
                </div>
              </div>
              <p style="color:#888;font-size:13px;text-align:center;">
                Enter this code in the ShareBite app to reset your password.
              </p>
              <hr style="border:none;border-top:1px solid #eee;margin:24px 0;">
              <p style="color:#bbb;font-size:12px;text-align:center;">
                If you didn't request this, ignore this email. Your password won't change.
              </p>
            </div>
          </div>
        </body></html>
        """
        msg.attach(MIMEText(html, "html"))

        with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT) as s:
            s.ehlo(); s.starttls()
            s.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
            s.sendmail(settings.FROM_EMAIL, to_email, msg.as_string())

        logger.info(f"OTP email sent to {to_email}")
    except Exception as e:
        logger.error(f"Failed to send OTP email to {to_email}: {e}")
