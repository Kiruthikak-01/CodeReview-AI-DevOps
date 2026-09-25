# CodeReview AI

**AI-Powered Automated Code Review & Quality Analysis Platform with Production CI/CD**

CodeReview AI is an enterprise-grade platform that automates pull request and code snippet reviews using deterministic static analysis, machine learning heuristics, and LLM-driven remediation advice. It features full automated testing, strict quality gates, containerized microservices, Prometheus & Grafana observability, and zero-downtime CI/CD deployment.

---

## 1. System Architecture

```
                   +---------------------------------------+
                   |          React Frontend (Vite)        |
                   |       (Nginx Container :3000)         |
                   +-------------------+-------------------+
                                       |
                   +-------------------+-------------------+
                   |         FastAPI Backend Core          |
                   |        (Python 3.12 :8000)            |
                   +---------+-------------------+---------+
                             |                   |
            +----------------+--+             +--+----------------+
            | PostgreSQL 15 DB  |             |  AI Review Engine |
            |  (Port :5432)     |             |  (Python :8001)   |
            +-------------------+             +-------------------+
                             |                   |
                             +---------+---------+
                                       | /metrics
                                       v
                             +-------------------+
                             | Prometheus (:9090)|
                             +---------+---------+
                                       |
                                       v
                             +-------------------+
                             |  Grafana (:3001)  |
                             +-------------------+
```

---

## 2. Team Member Responsibilities

| Role | Module | Key Deliverables |
| :--- | :--- | :--- |
| **Member 1** | Frontend / UI | Modern React + TypeScript SPA, dashboard analytics, code submission interface, review issue viewer |
| **Member 2** | Backend & Database | FastAPI REST API, PostgreSQL persistence via SQLAlchemy & Alembic, JWT authentication, project management |
| **Member 3** | AI Review Engine | AST static analysis, rule-based security checks, LLM prompt engineering, code quality scoring |
| **Member 4** | DevOps & Cloud | GitHub Actions CI/CD pipeline, Docker containerization, GHCR registry, AWS EC2 zero-downtime deployment, Prometheus & Grafana monitoring, quality & security gates |

---

## 3. Quickstart (Docker Compose - Recommended)

The quickest way to start the entire system (Frontend + Backend + AI Engine + PostgreSQL + Prometheus + Grafana):

```bash
# 1. Clone repository
git clone https://github.com/Kiruthikak-01/CodeReview-AI-DevOps.git
cd CodeReview-AI-DevOps

# 2. Copy environment file
cp .env.example .env

# 3. Start all services
docker compose up --build -d
```

### Access URLs:
- **Frontend Web UI:** [http://localhost:3000](http://localhost:3000)
- **Backend API & Swagger Docs:** [http://localhost:8000/docs](http://localhost:8000/docs)
- **Backend Health Check:** [http://localhost:8000/health](http://localhost:8000/health)
- **Backend Prometheus Metrics:** [http://localhost:8000/metrics](http://localhost:8000/metrics)
- **AI Engine Health Check:** [http://localhost:8001/health](http://localhost:8001/health)
- **Prometheus UI:** [http://localhost:9090](http://localhost:9090)
- **Grafana Dashboards:** [http://localhost:3001](http://localhost:3001) (default login: `admin` / `admin`)

---

## 4. Local Development (Without Docker)

### Backend
```bash
cd backend
python -m venv venv
# Windows: venv\Scripts\activate | Unix: source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### AI Engine
```bash
cd ai-engine
pip install -r requirements.txt
uvicorn main:app --reload --port 8001
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

---

## 5. Automated Testing Suite

All tests are executed on every commit via GitHub Actions CI:

```bash
# 1. Frontend Unit Tests (Vitest)
cd frontend
npm run test:run

# 2. Backend Integration & API Tests (Pytest)
cd backend
pytest test_main.py -v

# 3. AI Engine Static Analysis & Heuristics Tests (Pytest)
cd ai-engine
pytest tests/ -v
```

---

## 6. CI/CD Pipeline & Quality Gates

The project utilizes an automated GitHub Actions pipeline (`.github/workflows/ci.yml`):

1. **Automated Testing:** Vitest for Frontend, Pytest for Backend (12 integration tests with SQLite), and Pytest for AI Engine (3 tests).
2. **Quality Gates:** SonarQube / SonarCloud static analysis with code coverage and duplication inspection.
3. **Security Scanning:** Semgrep SAST scanning for OWASP Top 10 vulnerabilities and hardcoded secrets.
4. **Container Security:** Aqua Security Trivy scanning container images for OS and library CVEs.
5. **Image Registry:** Multi-stage Docker builds pushed automatically to GitHub Container Registry (`ghcr.io`).
6. **Cloud Deployment:** Automated SSH deployment to AWS EC2 with zero-downtime rolling updates and automated health checks.
7. **Observability:** Prometheus real-time scraping with custom Grafana dashboards for latency (p50/p95/p99), error rates, and request throughput.

For full DevOps specifications, configuration options, and runbooks, see [DevOps Guide](docs/devops-guide.md).

---

## 7. Backend API Endpoints (Member 2)

All schemas match the frontend `auth.ts` and `review.ts` interfaces:
- **GET** `/health` (Service health check)
- **GET** `/metrics` (Prometheus metrics exposition)
- **POST** `/api/auth/register` (Register a new user)
- **POST** `/api/auth/login` (Returns JWT access token)
- **GET** `/api/auth/me` (Returns current authenticated user)
- **POST** `/api/projects` (Create project)
- **GET** `/api/projects` (List user projects)
- **POST** `/api/reviews` (Create submission & review status 'pending')
- **GET** `/api/reviews` (List all review history)
- **GET** `/api/reviews/{id}` (Get specific review details)
- **GET** `/api/dashboard` (Aggregate metrics and issue severity)

---

## 8. Member 3 AI Engine Integration

1. **Analysis Flow:** `POST /api/reviews` records a submission and sets review status to `pending`. The background task invokes `http://ai-engine:8001/analyze`.
2. **Review Status Lifecycle:** `pending` → `analyzing` → `completed` (or `failed`).
3. **Findings & Scoring:** AI engine returns `quality_score`, `issues` (file, line, rule, severity, explanation, remediation), and `summary`.
4. **Completion:** Results persist in PostgreSQL and dashboard aggregate statistics update in real-time.
