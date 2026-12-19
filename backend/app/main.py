from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import JSONResponse
from contextlib import asynccontextmanager
import os
import logging

from app.core.config import settings
from app.core.database import engine
from app.models import (
    User, UserProfile, Organization, FoodCategory, FoodDonation,
    FoodRequest, Volunteer, PickupAssignment, DeliveryRecord,
    Notification, Review, Report, AIRecommendation, AdminLog,
)
from app.core.database import Base
from app.api.routes import (
    auth, users, food, requests, volunteers,
    organizations, notifications, recommendations, admin, reports, tracking, chat,
)

logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Create tables and seed on startup
    Base.metadata.create_all(bind=engine)
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    os.makedirs(os.path.join(settings.UPLOAD_DIR, "donations"), exist_ok=True)
    os.makedirs(os.path.join(settings.UPLOAD_DIR, "avatars"), exist_ok=True)
    os.makedirs(os.path.join(settings.UPLOAD_DIR, "org_docs"), exist_ok=True)
    try:
        from app.utils.seed import seed
        seed()
    except Exception as e:
        logger.warning(f"Seed skipped or failed: {e}")
    yield


app = FastAPI(
    title="ShareBite API",
    description=(
        "AI-Driven Food Sharing Platform API. "
        "Connects food donors with recipients, NGOs and volunteers."
    ),
    version="1.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    lifespan=lifespan,
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        settings.FRONTEND_URL,
        "http://localhost:5173",
        "http://localhost:3000",
        "http://10.0.2.2:8000",  # Android emulator
        "*",  # Allow all for development; restrict in production
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Static file serving for uploads
if os.path.exists(settings.UPLOAD_DIR):
    app.mount("/uploads", StaticFiles(directory=settings.UPLOAD_DIR), name="uploads")

# Register routers
app.include_router(auth.router, prefix="/api/v1")
app.include_router(users.router, prefix="/api/v1")
app.include_router(food.router, prefix="/api/v1")
app.include_router(requests.router, prefix="/api/v1")
app.include_router(volunteers.router, prefix="/api/v1")
app.include_router(organizations.router, prefix="/api/v1")
app.include_router(notifications.router, prefix="/api/v1")
app.include_router(recommendations.router, prefix="/api/v1")
app.include_router(admin.router, prefix="/api/v1")
app.include_router(reports.router, prefix="/api/v1")
app.include_router(tracking.router, prefix="/api/v1")
app.include_router(chat.router, prefix="/api/v1")


@app.get("/", tags=["Health"])
def root():
    return {
        "app": settings.APP_NAME,
        "version": "1.0.0",
        "status": "running",
        "docs": "/api/docs",
    }


@app.get("/health", tags=["Health"])
def health():
    return {"status": "healthy"}


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Unhandled exception: {exc}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal server error"},
    )
