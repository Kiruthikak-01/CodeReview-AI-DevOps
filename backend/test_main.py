"""
Backend test suite — Member 4 responsibility: health check test.
Member 2 will add full auth/review tests.
"""

from fastapi.testclient import TestClient
from main import app

client = TestClient(app)


def test_health_check():
    """Verify the /health endpoint returns a 200 OK with healthy status."""
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert data["service"] == "codereview-ai-backend"


def test_openapi_docs_accessible():
    """Verify FastAPI auto-generated docs are reachable."""
    response = client.get("/docs")
    assert response.status_code == 200


def test_api_auth_register_stub():
    """Verify the register stub responds (Member 2 will fill in real logic)."""
    response = client.post("/api/auth/register")
    assert response.status_code == 200


def test_api_dashboard_stub():
    """Verify the dashboard stub responds."""
    response = client.get("/api/dashboard")
    assert response.status_code == 200
