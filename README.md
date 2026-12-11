# Zenith

A clinical chart, document ingestion, and medication safety web application. Currently being rebuilt from scratch from our 2025 AI.Deas Hackathon Android prototype into a full-stack Python and React app.

> **Follow the build:** Read the [Devlogs](docs/devlogs/) for progress notes, design decisions, and bugs hit along the way.

## Tech Stack

- **Backend:** Python 3.12, FastAPI, Pydantic v2, SQLAlchemy 2.0 (async), Alembic, PyJWT, Argon2 (`pwdlib`)
- **Database & Tracing:** PostgreSQL 16 (`pgvector`), Arize Phoenix (Docker Compose)
- **Frontend:** React, TypeScript, Vite, Tailwind CSS v4, TanStack Query, React Router, Phosphor Icons
- **CI & Testing:** GitHub Actions, Ruff, Pytest, ESLint, Vitest

## Project Structure

```text
Zenith/
├── backend/              # FastAPI app, SQLAlchemy models, Alembic migrations, pytest
├── frontend/             # React + TypeScript + Vite app
├── brand/                # Zenith SVG logo variations and showcase
├── docs/
│   └── devlogs/          # Build devlogs (see docs/devlogs/README.md)
├── docker-compose.yml    # PostgreSQL 16 (pgvector) + Arize Phoenix
└── .github/workflows/    # CI checks (backend + frontend)
```

## Running Locally

### 1. Environment files
Copy `.env.example` to `.env` in the repo root and set `POSTGRES_PASSWORD`, and configure `backend/.env` with `DATABASE_URL` and `JWT_SECRET`.

### 2. Start PostgreSQL & Phoenix
```powershell
docker compose up -d
```

### 3. Run the Backend (`http://127.0.0.1:8000`)
```powershell
cd backend
.\.venv\Scripts\Activate.ps1
alembic upgrade head
python -m app.seed
uvicorn app.main:app --reload
```

### 4. Run the Frontend (`http://localhost:5173`)
```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173/login` and use the beta test accounts (`Demo Physician`, `Demo Nurse`, `Demo Admin`) or sign in with a seeded account.

## Running Checks

- **Backend:** `cd backend; ruff check .; pytest`
- **Frontend:** `cd frontend; npm run lint; npx tsc --noEmit; npm run build; npm test`
