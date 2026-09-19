# CodeReview AI — React + TypeScript Frontend

> **AI-powered code review for better, safer software.**  
> Developed as part of the DevOps Software Development Platform Project (Member 1 — Frontend/UI Engineer).

---

## 🛠️ Technology Stack
- **Framework**: React 18 + Vite
- **Language**: TypeScript 5
- **Editor**: Monaco Editor (`@monaco-editor/react`)
- **Routing**: React Router DOM v6
- **HTTP Client**: Axios (configured with central base URL & bearer token interceptors)
- **Styling**: Tailwind CSS + Glassmorphism dark theme
- **Icons**: Lucide React
- **Testing**: Vitest + React Testing Library + JSDOM
- **Containerization**: Docker (Multi-stage build with Nginx)

---

## 🚀 Getting Started

### 1. Installation
```bash
cd frontend
npm install
```

### 2. Environment Setup
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

Environment Variables:
- `VITE_API_BASE_URL`: Base URL of the FastAPI backend (Default: `http://localhost:8000`).

### 3. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🧪 Testing & Build

### Run Unit Tests
```bash
npm run test:run
```

### Production Build
```bash
npm run build
```

---

## 🐳 Docker Containerization

### Build Image
```bash
docker build -t codereview-ai-frontend .
```

### Run Container
```bash
docker run -d -p 3000:80 --name frontend-app codereview-ai-frontend
```

---

## 🔗 FastAPI Backend Integration
The frontend connects to the FastAPI backend via `src/services/api.ts`.  
See [`docs/frontend-api-contract.md`](../docs/frontend-api-contract.md) for full endpoint specifications.
