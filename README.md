# CodeReview AI — AI-Powered Automated Code Review Platform

CodeReview AI is an automated code review and quality analysis platform integrated into a DevOps CI/CD pipeline. It scans source code using static analysis rules and AI synthesis engines to identify security vulnerabilities, code smells, bugs, and maintainability concerns.

---

## 🛠️ Repository Structure
- `frontend/`: React 18, TypeScript, Monaco Editor, Tailwind CSS, Vitest UI application.
- `backend/`: FastAPI backend server (Member 2).
- `ai-engine/`: Static analysis AST scanners & AI explanation engine (Member 3).
- `docker/`: Docker Compose & container configurations (Member 4).
- `docs/`: Architecture diagrams and API contract specs ([`frontend-api-contract.md`](docs/frontend-api-contract.md)).

---

## 🚀 Quick Start (Frontend)
```bash
cd frontend
npm install
npm run dev
```

For full setup and API specifications, see [`frontend/README.md`](frontend/README.md).
