"""
CodeReview AI — FastAPI Backend (Member 2 implementation + Member 4 health check)
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import os

from app.core.config import settings
from app.db.database import engine
from app.db import models
from app.routers import auth, projects, reviews, dashboard

# Fallback: Auto-create tables if Alembic wasn't run
models.Base.metadata.create_all(bind=engine)

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="AI-Powered Automated Code Review Platform",
    version="1.0.0",
)

# ---------------------------------------------------------------------------
# CORS — allow the frontend origin (configured via env)
# ---------------------------------------------------------------------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------------------------------------------------------------------
# Health Check — Member 4 responsibility
# ---------------------------------------------------------------------------
@app.get("/health", tags=["Health"])
def health_check():
    """
    Health check endpoint used by Docker, CI pipeline, and load balancers.
    """
    return {"status": "healthy", "service": "codereview-ai-backend"}

# ---------------------------------------------------------------------------
# API Routes — Member 2 implementation
# ---------------------------------------------------------------------------
app.include_router(auth.router, prefix=f"{settings.API_V1_STR}/auth", tags=["Auth"])
app.include_router(projects.router, prefix=f"{settings.API_V1_STR}/projects", tags=["Projects"])
app.include_router(reviews.router, prefix=f"{settings.API_V1_STR}/reviews", tags=["Reviews"])
app.include_router(dashboard.router, prefix=f"{settings.API_V1_STR}/dashboard", tags=["Dashboard"])
