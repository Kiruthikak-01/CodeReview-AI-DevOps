# CodeReview AI — DevOps & Cloud Engineering Guide (Member 4)

This comprehensive guide details the infrastructure, CI/CD pipeline, containerization, security scanning, quality gates, cloud deployment, and monitoring architecture for the **CodeReview AI** platform.

---

## 1. Architecture Overview

```
                      +-----------------------------------+
                      |         GitHub Repository         |
                      |   (main, develop, feature/**)     |
                      +-----------------+-----------------+
                                        | (push / PR)
                                        v
                 +---------------------------------------------+
                 |            GitHub Actions CI/CD             |
                 +---------------------------------------------+
                 | 1. Frontend Test & Build (Node 20, Vitest)  |
                 | 2. Backend Test & Validate (Python 3.12)    |
                 | 3. AI Engine Test & Validate (Python 3.11)  |
                 | 4. Quality Gate: SonarQube / SonarCloud     |
                 | 5. Security Gate: Semgrep SAST & Secrets    |
                 | 6. Docker Multi-Stage Builds (3 containers) |
                 | 7. Vulnerability Scan: Trivy (CRITICAL/HIGH)|
                 +----------------------+----------------------+
                                        | (main push only)
                                        v
                 +---------------------------------------------+
                 | GitHub Container Registry (ghcr.io)         |
                 |  - backend:${SHA} & :latest                 |
                 |  - frontend:${SHA} & :latest                |
                 |  - ai-engine:${SHA} & :latest               |
                 +----------------------+----------------------+
                                        | (SSH Deployment)
                                        v
                 +---------------------------------------------+
                 |         Production Cloud Host (AWS EC2)     |
                 +---------------------------------------------+
                 |  Docker Compose Runtime:                    |
                 |   - Frontend (React + Nginx :3000)          |
                 |   - Backend (FastAPI :8000)                 |
                 |   - AI Engine (FastAPI :8001)               |
                 |   - PostgreSQL (Database :5432)             |
                 |   - Prometheus (Metrics :9090)              |
                 |   - Grafana (Observability :3001)           |
                 +---------------------------------------------+
```

---

## 2. CI/CD Pipeline (`.github/workflows/ci.yml`)

The pipeline runs automatically on all pushes to `main`, `develop`, and `feature/**`, as well as pull requests to `main` and `develop`.

### Pipeline Stages & Quality Gates

| Stage | Tool / Runner | Purpose | Quality Gate Threshold |
| :--- | :--- | :--- | :--- |
| **Frontend** | Node 20 / Vitest | Runs unit tests for components, state, and API services | 100% test pass rate + clean Vite production bundle |
| **Backend** | Python 3.12 / pytest | Unit tests for Auth, Projects, Reviews, Health, and `/metrics` | 100% test pass rate (12 tests) with SQLite fixture |
| **AI Engine** | Python 3.11 / pytest | Tests static analysis rules (eval, broad exceptions, logging) | 100% test pass rate (3 tests) |
| **Code Quality** | SonarQube / SonarCloud | Static code analysis, test coverage, and duplication analysis | Quality Gate status check |
| **SAST Security** | Semgrep | OWASP Top 10, CWE patterns, Python/TS security rules, leaked secrets | Automated vulnerability detection |
| **Container Build** | Docker Buildx / BuildKit | Multi-stage, cached container image builds | Build success with image output |
| **Container Security** | Aqua Security Trivy | Container OS package & library vulnerability scan | CRITICAL & HIGH CVE reporting |
| **Registry Push** | GHCR (`ghcr.io`) | Pushes versioned SHA tag and `latest` tag | main branch only |
| **Cloud Deploy** | SSH / Appleboy Action | Pulls images on EC2, starts compose stack, verifies `/health` | main branch only |

---

## 3. Containerization Strategy

Every microservice uses production-hardened Docker containers:

### 3.1 Backend (`backend/Dockerfile`)
- **Stage 1 (Builder):** Uses `python:3.12-slim`, compiles dependencies with `libpq-dev` and `build-essential`. Installs into `/install`.
- **Stage 2 (Runtime):** Lightweight `python:3.12-slim` containing only `libpq5` runtime library and `curl`.
- **Security:** Non-root system user (`appuser:appgroup`).
- **Healthcheck:** `HEALTHCHECK CMD curl -f http://localhost:8000/health || exit 1`

### 3.2 Frontend (`frontend/Dockerfile`)
- **Stage 1 (Build):** Uses `node:20-alpine`, runs `npm ci` and `npm run build`. Bakes `VITE_API_BASE_URL` at build time.
- **Stage 2 (Production):** High-performance `nginx:1.27-alpine-slim`.
- **SPA Routing:** Configured in `frontend/nginx.conf` with `try_files $uri $uri/ /index.html` to support client-side routing.
- **Healthcheck:** `HEALTHCHECK CMD wget -qO- http://localhost:80/ || exit 1`

### 3.3 AI Engine (`ai-engine/Dockerfile`)
- Lightweight `python:3.11-slim` container exposing port `8001`.
- Built-in zero-dependency health check:
  `HEALTHCHECK CMD python -c "import urllib.request; urllib.request.urlopen('http://localhost:8001/health')" || exit 1`

---

## 4. Local Deployment with Docker Compose

To run the complete production-like stack locally (Database + Backend + AI Engine + Frontend + Prometheus + Grafana):

### Step 1: Prepare Environment
```bash
cp .env.example .env
```
Ensure the following variables are configured in `.env`:
```env
POSTGRES_USER=postgres
POSTGRES_PASSWORD=your_secure_password
POSTGRES_DB=codereview_db
JWT_SECRET=super_secret_jwt_key_at_least_32_characters_long
JWT_SECRET_KEY=super_secret_jwt_key_at_least_32_characters_long
OPENAI_API_KEY=optional_or_your_openai_key
GF_ADMIN_USER=admin
GF_ADMIN_PASSWORD=admin
```

### Step 2: Build and Run
```bash
docker compose up --build -d
```

### Step 3: Verify Services
- **Frontend Web App:** [http://localhost:3000](http://localhost:3000)
- **Backend API & Swagger Docs:** [http://localhost:8000/docs](http://localhost:8000/docs)
- **Backend Health Check:** [http://localhost:8000/health](http://localhost:8000/health)
- **Backend Metrics:** [http://localhost:8000/metrics](http://localhost:8000/metrics)
- **AI Engine Health Check:** [http://localhost:8001/health](http://localhost:8001/health)
- **Prometheus UI:** [http://localhost:9090](http://localhost:9090)
- **Grafana Dashboard:** [http://localhost:3001](http://localhost:3001) (Login: `admin` / `admin`)

---

## 5. Monitoring & Observability Architecture

### 5.1 Prometheus Configuration (`monitoring/prometheus.yml`)
Scrapes metrics every 15 seconds across services:
- `backend` at `http://backend:8000/metrics`
- `ai-engine` at `http://ai-engine:8001/metrics`
- `prometheus` internal metrics

### 5.2 Prometheus Fast-API Instrumentator
Integrated directly in `backend/main.py`:
- `http_requests_total`: Counter by method, handler, status
- `http_request_duration_seconds`: Histogram measuring latency percentiles (p50, p95, p99)
- `process_cpu_seconds_total` & `process_resident_memory_bytes`

### 5.3 Grafana Dashboards (`monitoring/grafana/provisioning/`)
- Pre-provisioned Prometheus datasource (`datasources/prometheus.yml`)
- Auto-imported dashboard (`dashboards/codereview_ai.json`):
  - Request Throughput (req/s)
  - Error Rate (4xx / 5xx responses)
  - p95 & p99 Latency Percentiles
  - Container health status & uptime

---

## 6. Cloud Deployment (AWS EC2 / Production VPS)

### Required GitHub Secrets

Configure these under **Settings > Secrets and variables > Actions**:

| Secret Name | Description | Example |
| :--- | :--- | :--- |
| `EC2_HOST` | Public IP or DNS of the server | `54.210.12.34` |
| `EC2_USERNAME` | SSH username | `ubuntu` |
| `EC2_SSH_KEY` | Private PEM key content | `-----BEGIN RSA PRIVATE KEY-----...` |
| `SONAR_TOKEN` | (Optional) SonarCloud token | `abc12345...` |
| `SONAR_HOST_URL` | (Optional) SonarCloud URL | `https://sonarcloud.io` |
| `SEMGREP_APP_TOKEN`| (Optional) Semgrep dashboard token | `tok_...` |

### Zero-Downtime Deployment Flow
1. GitHub Actions authenticates to the EC2 instance via SSH.
2. Updates `docker-compose.prod.yml` referencing specific image tags `${{ github.sha }}`.
3. Authenticates with GitHub Container Registry via `GITHUB_TOKEN`.
4. Pulls images:
   ```bash
   docker pull ghcr.io/<owner>/codereview-ai-backend:<sha>
   docker pull ghcr.io/<owner>/codereview-ai-frontend:<sha>
   docker pull ghcr.io/<owner>/codereview-ai-engine:<sha>
   ```
5. Executes rolling update:
   ```bash
   docker compose -f docker-compose.prod.yml up -d --remove-orphans
   ```
6. Runs automated health check probe:
   ```bash
   curl -f http://localhost:8000/health
   curl -f http://localhost:8001/health
   ```
7. Cleans up dangling and unused images:
   ```bash
   docker image prune -f
   ```

### Rollback Procedure
If a production issue occurs:
1. Re-deploy a known healthy commit SHA via GitHub Actions workflow dispatch, or
2. SSH into the server and run:
   ```bash
   cd ~/codereview-ai
   # Set previous commit SHA in docker-compose.prod.yml
   docker compose -f docker-compose.prod.yml up -d
   ```
