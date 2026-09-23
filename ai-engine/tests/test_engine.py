from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

def test_health_check():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "healthy"}

def test_analyze_code_python():
    payload = {
        "source_code": "def hello():\\n    try:\\n        eval('1 + 1')\\n    except Exception as e:\\n        print('error')",
        "language": "python",
        "submission_id": "sub-123"
    }
    response = client.post("/analyze", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["submission_id"] == "sub-123"
    assert "quality_score" in data
    assert "issues" in data
    assert len(data["issues"]) > 0
    
    rules = [issue["rule"] for issue in data["issues"]]
    # Should catch eval
    assert "S307" in rules
    # Should catch broad exception
    assert "B036" in rules
    # Should catch print
    assert "T201" in rules

def test_analyze_code_javascript():
    payload = {
        "source_code": "function add(a, b) {\\n    console.log(a);\\n    return eval(a + b);\\n}",
        "language": "javascript",
        "submission_id": "sub-456"
    }
    response = client.post("/analyze", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["submission_id"] == "sub-456"
    assert "quality_score" in data
    
    rules = [issue["rule"] for issue in data["issues"]]
    # Should catch console.log
    assert "no-console" in rules
    # Should catch eval
    assert "no-eval" in rules
