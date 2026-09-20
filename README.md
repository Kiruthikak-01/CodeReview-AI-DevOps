# CodeReview AI Backend (Member 2 Implementation)

## Backend Overview
The backend is a FastAPI application that provides AI-powered automated code review, designed securely around a PostgreSQL database for full data persistence. It exposes endpoints for Authentication (JWT), Project Management, Code Submission, and Dashboard Analytics.

## Architecture
**Current State (Member 2):**
Frontend (React) → FastAPI → PostgreSQL (Managed via SQLAlchemy & Alembic)

**Future State (Member 3 Integration):**
FastAPI → AI/Static Analysis Engine (Updates DB Review & Issue schemas dynamically)

## Setup
### Prerequisites
- Python 3.10+
- PostgreSQL
- Docker (optional)

### Environment Variables
Copy `.env.example` to `.env` in the `backend/` directory:
```env
DATABASE_URL=postgresql://user:password@localhost:5432/codereviewdb
JWT_SECRET_KEY=your-super-secret-key
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60
FRONTEND_ORIGIN=http://localhost:3000
```
*(If `DATABASE_URL` is omitted, the app defaults to `sqlite:///./sql_app.db` for rapid local testing).*

### Installation
```bash
cd backend
python -m venv venv
# Windows: venv\Scripts\activate | Mac/Linux: source venv/bin/activate
pip install -r requirements.txt
```

### PostgreSQL & Migration
To generate the initial database tables via Alembic:
*(Note: Attempt this after Member 2's implementation is finalized)*
```bash
alembic revision --autogenerate -m "Initial migration"
alembic upgrade head
```

## Running
Start the FastAPI server:
```bash
cd backend
uvicorn main:app --reload --port 8000
```

## Testing
To run the test suite:
```bash
cd backend
pytest -v
```

## API Endpoints
All schemas perfectly match the frontend `auth.ts` and `review.ts` interfaces.
- **GET** `/health` (Service health check)
- **POST** `/api/auth/register` (Register a new user)
- **POST** `/api/auth/login` (Returns JWT access token)
- **GET** `/api/auth/me` (Returns current user)
- **POST** `/api/projects` (Create project)
- **GET** `/api/projects` (List user projects)
- **POST** `/api/reviews` (Create submission & review status 'pending')
- **GET** `/api/reviews` (List all review history)
- **GET** `/api/reviews/{id}` (Get specific review details)
- **GET** `/api/dashboard` (Aggregate metrics and issue severity)

## Member 3 Integration
This backend architecture is fully prepared for Member 3's AI/Static Analysis engine.

1. **Where Analysis Should Connect:**
   The frontend `POST /api/reviews` route simply creates a `Submission`, then a `Review` tied with `status = "pending"`. The AI engine should intercept this routine inside `backend/app/routers/reviews.py` (or as an async background task Celery/FastAPI BackgroundTasks).

2. **How a Review Starts:**
   Submission is safely written to the Database. `status` is currently `"pending"`.

3. **Review Statuses:**
   Valid transition: `pending` → `analyzing` → `completed` (or `failed`).

4. **Storing Issues & Scores:**
   Once static analysis/AI outputs findings, the AI handler should construct `Issue` models via SQLAlchemy (storing severity, code explanations, suggested fixes, line numbers) mapping to the `review_id`. 
   `overall_score`, `security_score`, `bugs_score`, `performance_score`, `maintainability_score`, and `code_style_score` columns exist natively on the `Review` table for easy updating.

5. **Completion:**
   Update the `status="completed"`, fill out the `summary`, set the `completed_at` timestamp, and `db.commit()` to finalize the review.
