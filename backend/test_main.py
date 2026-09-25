"""
Backend test suite — Member 4 responsibility.

Tests use SQLite (in-memory) via DATABASE_URL env var defaulting to sqlite.
No real PostgreSQL required for CI tests.
"""

import os
import pytest
from fastapi.testclient import TestClient

# Ensure we use SQLite for tests — set before importing app
if not os.environ.get("USE_REAL_DB"):
    os.environ["DATABASE_URL"] = "sqlite:///./test_ci.db"
os.environ.setdefault("JWT_SECRET", "ci_test_secret_not_for_production_at_least_32_chars")
os.environ.setdefault("JWT_SECRET_KEY", "ci_test_secret_not_for_production_at_least_32_chars")
os.environ.setdefault("FRONTEND_ORIGIN", "http://localhost:3000")

from main import app  # noqa: E402

client = TestClient(app)


# ---------------------------------------------------------------------------
# Health check tests
# ---------------------------------------------------------------------------

def test_health_check():
    """Verify the /health endpoint returns 200 OK with healthy status."""
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert data["service"] == "codereview-ai-backend"


# ---------------------------------------------------------------------------
# API documentation
# ---------------------------------------------------------------------------

def test_openapi_docs_accessible():
    """Verify FastAPI auto-generated docs are reachable."""
    response = client.get("/docs")
    assert response.status_code == 200


def test_openapi_json_accessible():
    """Verify OpenAPI schema JSON is reachable."""
    response = client.get("/openapi.json")
    assert response.status_code == 200
    schema = response.json()
    assert "openapi" in schema
    assert "paths" in schema


# ---------------------------------------------------------------------------
# Auth endpoint shape tests (no real DB call — just schema validation)
# ---------------------------------------------------------------------------

def test_register_missing_body_returns_422():
    """POST /api/auth/register with no body should return 422 Unprocessable Entity."""
    response = client.post("/api/auth/register")
    assert response.status_code == 422


def test_login_missing_body_returns_422():
    """POST /api/auth/login with no body should return 422 Unprocessable Entity."""
    response = client.post("/api/auth/login")
    assert response.status_code == 422


def test_register_invalid_email_returns_422():
    """POST /api/auth/register with invalid email should return 422."""
    response = client.post(
        "/api/auth/register",
        json={"email": "not-an-email", "name": "Test", "password": "pass"},
    )
    assert response.status_code in (422, 400)


# ---------------------------------------------------------------------------
# Auth + Review workflow (SQLite in-memory)
# ---------------------------------------------------------------------------

def test_full_auth_and_review_flow():
    """
    End-to-end test: register → login → create project → submit review → list reviews.
    Uses SQLite fallback (no PostgreSQL needed in CI).
    """
    import uuid
    unique_email = f"testuser_{uuid.uuid4().hex[:8]}@example.com"

    # Register
    reg = client.post(
        "/api/auth/register",
        json={"email": unique_email, "name": "CI Test User", "password": "SecurePass123!"},
    )
    assert reg.status_code == 201, f"Register failed: {reg.text}"
    token = reg.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # Get current user
    me = client.get("/api/auth/me", headers=headers)
    assert me.status_code == 200
    assert me.json()["email"] == unique_email

    # Create project
    proj = client.post(
        "/api/projects",
        json={"name": "CI Test Project", "description": "Automated test project"},
        headers=headers,
    )
    assert proj.status_code == 201, f"Create project failed: {proj.text}"
    project_id = proj.json()["id"]

    # Submit review
    review = client.post(
        "/api/reviews",
        json={
            "projectId": project_id,
            "filename": "test.py",
            "language": "Python",
            "code": "def hello():\n    print('hello world')\n",
            "description": "CI test submission",
        },
        headers=headers,
    )
    assert review.status_code == 201, f"Create review failed: {review.text}"
    review_data = review.json()
    assert review_data["status"] in ["pending", "completed"]
    assert review_data["filename"] == "test.py"
    assert "score" in review_data
    review_id = review_data["id"]

    # List reviews
    reviews = client.get("/api/reviews", headers=headers)
    assert reviews.status_code == 200
    assert isinstance(reviews.json(), list)
    assert any(r["id"] == review_id for r in reviews.json())

    # Get specific review
    single = client.get(f"/api/reviews/{review_id}", headers=headers)
    assert single.status_code == 200
    assert single.json()["id"] == review_id


def test_dashboard_requires_auth():
    """Dashboard endpoint must return 401 when no token provided."""
    response = client.get("/api/dashboard")
    assert response.status_code == 401


def test_dashboard_authenticated():
    """Authenticated request to dashboard returns 200 with expected fields."""
    import uuid
    unique_email = f"dashuser_{uuid.uuid4().hex[:8]}@example.com"

    reg = client.post(
        "/api/auth/register",
        json={"email": unique_email, "name": "Dash User", "password": "SecurePass123!"},
    )
    assert reg.status_code == 201
    token = reg.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    dash = client.get("/api/dashboard", headers=headers)
    assert dash.status_code == 200
    data = dash.json()
    assert "totalReviews" in data
    assert "criticalIssues" in data
    assert "avgQualityScore" in data


def test_protected_route_invalid_token():
    """Using an invalid JWT token should return 401."""
    headers = {"Authorization": "Bearer invalid.token.here"}
    response = client.get("/api/auth/me", headers=headers)
    assert response.status_code == 401


# ---------------------------------------------------------------------------
# Application import validation
# ---------------------------------------------------------------------------

def test_app_has_required_routes():
    """Verify all required API routes are registered via OpenAPI schema."""
    response = client.get("/openapi.json")
    assert response.status_code == 200
    paths = response.json()["paths"]
    assert "/health" in paths
    assert "/api/auth/register" in paths
    assert "/api/auth/login" in paths
    assert "/api/auth/me" in paths
    assert "/api/reviews" in paths
    assert "/api/dashboard" in paths


def test_metrics_endpoint_accessible():
    """Verify Prometheus metrics endpoint is exposed and returns 200."""
    response = client.get("/metrics")
    assert response.status_code == 200
    assert "process_cpu_seconds_total" in response.text or "http" in response.text or "# HELP" in response.text


def test_devsecops_endpoints():
    """Verify DevSecOps telemetry and toolchain endpoints."""
    toolchain_res = client.get("/api/devsecops/toolchain")
    assert toolchain_res.status_code == 200
    assert len(toolchain_res.json()) >= 8

    pipelines_res = client.get("/api/devsecops/pipelines")
    assert pipelines_res.status_code == 200
    assert len(pipelines_res.json()) >= 1

    deployments_res = client.get("/api/devsecops/deployments")
    assert deployments_res.status_code == 200
    assert "current" in deployments_res.json()

    security_res = client.get("/api/devsecops/security-posture")
    assert security_res.status_code == 200
    assert "securityScore" in security_res.json()

    observability_res = client.get("/api/devsecops/observability")
    assert observability_res.status_code == 200
    assert "apiMetrics" in observability_res.json()


