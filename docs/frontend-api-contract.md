# Frontend-to-Backend API Contract (FastAPI Integration Specs)

> **Project**: CodeReview AI  
> **Author**: Member 1 (Frontend Engineer)  
> **Target Consumer**: Member 2 (Backend/Database) & Member 3 (AI/Static Analysis)

---

## 1. Authentication Endpoints

### `POST /api/auth/register`
Creates a new user account and returns JWT credentials.

**Request Body:**
```json
{
  "name": "Alex Mercer",
  "email": "alex@devops.org",
  "password": "SecurePassword123!"
}
```

**Response (`201 Created` or `200 OK`):**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer",
  "user": {
    "id": "usr-8812",
    "name": "Alex Mercer",
    "email": "alex@devops.org",
    "role": "Developer"
  }
}
```

---

### `POST /api/auth/login`
Authenticates user credentials and returns JWT bearer token.

**Request Body:**
```json
{
  "email": "alex@devops.org",
  "password": "SecurePassword123!"
}
```

**Response (`200 OK`):**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer",
  "user": {
    "id": "usr-8812",
    "name": "Alex Mercer",
    "email": "alex@devops.org",
    "role": "Developer"
  }
}
```

---

### `GET /api/auth/me`
Retrieves currently authenticated user profile based on Bearer token in header.

**Headers:**
`Authorization: Bearer <access_token>`

**Response (`200 OK`):**
```json
{
  "id": "usr-8812",
  "name": "Alex Mercer",
  "email": "alex@devops.org",
  "role": "Developer"
}
```

---

## 2. Code Review & Analysis Endpoints

### `POST /api/reviews`
Submits source code for static analysis and AI review generation.

**Request Body:**
```json
{
  "filename": "auth_controller.py",
  "language": "python",
  "code": "import sqlite3\n\ndef login(u, p):\n    query = \"SELECT * FROM users WHERE u='\" + u + \"'\"\n    # ...",
  "description": "User authentication endpoint handler"
}
```

**Response (`201 Created`):**
```json
{
  "id": "rev-9081",
  "filename": "auth_controller.py",
  "language": "python",
  "code": "import sqlite3\n\ndef login(u, p):\n    query = \"SELECT * FROM users WHERE u='\" + u + \"'\"\n    # ...",
  "description": "User authentication endpoint handler",
  "score": 54,
  "categoryScores": {
    "security": 35,
    "bugs": 55,
    "performance": 75,
    "maintainability": 60,
    "codeStyle": 50
  },
  "status": "completed",
  "createdAt": "2026-09-19T20:15:00Z",
  "totalIssues": 2,
  "criticalIssues": 1,
  "highIssues": 1,
  "mediumIssues": 0,
  "lowIssues": 0,
  "infoIssues": 0,
  "summary": "Critical SQL Injection and hardcoded secret detected.",
  "issues": [
    {
      "id": "iss-1",
      "title": "SQL Injection Vulnerability via String Concatenation",
      "severity": "critical",
      "category": "Security",
      "file": "auth_controller.py",
      "line": 4,
      "description": "Constructing SQL queries using string concatenation creates SQL injection risks.",
      "whyItMatters": "Attackers can bypass login checks or leak table data.",
      "suggestion": "Use parameterized queries.",
      "suggestedFixSnippet": "cursor.execute(\"SELECT * FROM users WHERE u=?\", (u,))"
    }
  ]
}
```

---

### `GET /api/reviews`
Lists review history.

**Response (`200 OK`):**
```json
[
  {
    "id": "rev-9081",
    "filename": "auth_controller.py",
    "language": "python",
    "score": 54,
    "status": "completed",
    "createdAt": "2026-09-19T20:15:00Z",
    "totalIssues": 2,
    "criticalIssues": 1,
    "highIssues": 1
  }
]
```

---

### `GET /api/reviews/{review_id}`
Returns full detailed review report for a specific review ID.

---

### `GET /api/dashboard`
Returns aggregated quality stats for the developer dashboard.

**Response (`200 OK`):**
```json
{
  "totalReviews": 28,
  "criticalIssues": 5,
  "highIssues": 8,
  "avgQualityScore": 78,
  "recentReviews": [ ... ]
}
```
