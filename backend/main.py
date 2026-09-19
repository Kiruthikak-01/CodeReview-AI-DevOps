"""
CodeReview AI — FastAPI Backend (Member 2 stub + Member 4 health check)
Member 4 is responsible for the /health endpoint.
All other routes are stubs for Member 2 to implement.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import os

app = FastAPI(
    title="CodeReview AI API",
    description="AI-Powered Automated Code Review Platform",
    version="1.0.0",
)

# ---------------------------------------------------------------------------
# CORS — allow the frontend origin (configured via env)
# ---------------------------------------------------------------------------
FRONTEND_ORIGIN = os.getenv("FRONTEND_ORIGIN", "http://localhost:3000")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_ORIGIN, "http://localhost:3000"],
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
    Returns a simple JSON response indicating the service is running.
    """
    return {"status": "healthy", "service": "codereview-ai-backend"}


# ---------------------------------------------------------------------------
# API Routes — Member 2 responsibility (stubs included so Docker/CI can build)
# ---------------------------------------------------------------------------

@app.post("/api/auth/register", tags=["Auth"])
def register():
    """Register a new user account."""
    return {"message": "Not yet implemented — Member 2"}


@app.post("/api/auth/login", tags=["Auth"])
def login():
    """Authenticate user credentials and return JWT."""
    return {"message": "Not yet implemented — Member 2"}


@app.get("/api/auth/me", tags=["Auth"])
def me():
    """Return currently authenticated user profile."""
    return {"message": "Not yet implemented — Member 2"}


@app.post("/api/reviews", tags=["Reviews"])
def create_review():
    """Submit code for AI review."""
    return {"message": "Not yet implemented — Member 2/3"}


@app.get("/api/reviews", tags=["Reviews"])
def list_reviews():
    """List review history."""
    return {"message": "Not yet implemented — Member 2"}


@app.get("/api/reviews/{review_id}", tags=["Reviews"])
def get_review(review_id: str):
    """Get a specific review by ID."""
    return {"message": "Not yet implemented — Member 2"}


@app.get("/api/dashboard", tags=["Dashboard"])
def get_dashboard():
    """Return aggregated quality stats."""
    return {"message": "Not yet implemented — Member 2"}
