Here is your **Day 1 Mentor Checklist** — 6 bite-sized checkpoints in exact order, with a **Verify** gate after each one so you always know it works before moving on. You write all the code; ping me anytime you want a hint or a code review on a specific checkpoint.

---

### Checkpoint 1 — Boot Postgres (`pgvector`) + Arize Phoenix *(~5 min)*
* Finish `db:` and `phoenix:` in `docker-compose.yml` (keep `backend:` and `frontend:` commented out for now).
* Run `docker compose up -d` and `docker compose ps`.
* **Verify:**
  1. `db` shows `Up (healthy)`.
  2. `http://localhost:6006` opens Arize Phoenix in your browser.
  3. Enable `pgvector` inside Postgres:
     ```powershell
     docker compose exec db psql -U zenith -d zenith -c "CREATE EXTENSION IF NOT EXISTS vector;"
     ```

---

### Checkpoint 2 — FastAPI Skeleton + `/health` *(~15 min)*
* Inside `backend/`:
  1. Create & activate a virtual env (`python -m venv .venv` -> `.\.venv\Scripts\Activate.ps1`).
  2. Install core deps (`fastapi`, `uvicorn[standard]`, `sqlalchemy[asyncio]`, `asyncpg`, `alembic`, `pgvector`, `pydantic-settings`, `pyjwt`, `pwdlib[argon2]`, `pytest`, `httpx`, `ruff`) and save them to `backend/requirements.txt`.
  3. Create `backend/.env` (and `.env.example`) with:
     * `DATABASE_URL=postgresql+asyncpg://zenith:zenith_dev_password@localhost:5432/zenith`
     * `JWT_SECRET=dev-secret-change-me`
  4. Write `backend/app/config.py` (Pydantic `BaseSettings`) and `backend/app/main.py` with `GET /health` -> `{"status": "ok"}`.
* **Verify:** Run `uvicorn app.main:app --reload` -> open `http://localhost:8000/docs` and execute `GET /health`.

---

### Checkpoint 3 — Async SQLAlchemy + 9 Tables + Alembic Migration *(~45 min)*
* Create `backend/app/database.py` (`create_async_engine`, `async_sessionmaker`, `Base`, `get_db` generator).
* Define the **9 tables** from [SYSTEM_DESIGN.md](file:///c:/Users/John%20Reniel/Documents/Zenith/docs/SYSTEM_DESIGN.md) Section 4 inside their bounded folders (`iam/models.py`, `patients/models.py`, `ingestion/models.py`, `copilot/models.py`, `audit/models.py`).
* Initialize async Alembic in `backend/`:
  ```powershell
  alembic init -t async alembic
  ```
  Point `alembic/env.py` to your `Base.metadata` and `settings.DATABASE_URL`, then run:
  ```powershell
  alembic revision --autogenerate -m "initial schema"
  alembic upgrade head
  ```
* **Verify:** Run `docker compose exec db psql -U zenith -d zenith -c "\dt"` — all 9+ tables should appear!

---

### Checkpoint 4 — Cookie JWT Auth, SMART Scopes, 1-Click Demo & `AuditEvent` *(~45 min)*
* In `backend/app/iam/`:
  1. Password hashing (`argon2`) + JWT encode/decode + helper to set an `httponly=True, samesite="lax"` cookie.
  2. A `ROLE_SCOPES` dictionary mapping `PHYSICIAN`, `NURSE`, `ADMIN` -> SMART v2 scopes, and a `require_scope("...")` FastAPI dependency.
  3. Endpoints: `POST /auth/register`, `POST /auth/login`, **`POST /auth/demo-login`** (accepts `{"role": "PHYSICIAN" | "NURSE" | "ADMIN"}`), `POST /auth/logout`, `GET /auth/me`.
* In `backend/app/audit/`: write `log_audit_event(...)` so any route can append to `audit_events`.
* **Verify:** Write 3 `pytest` tests in `backend/tests/test_auth.py`:
  1. `/auth/me` returns `401` when logged out.
  2. `/auth/demo-login` sets the cookie and `/auth/me` returns `200` with the role.
  3. A `NURSE` token gets `403` on a `PHYSICIAN`-only scoped route.

---

### Checkpoint 5 — React + Vite Frontend & `/login` Shell *(~30 min)*
* Inside `frontend/`:
  1. Scaffold Vite: `npm create vite@latest . -- --template react-ts`
  2. Install `react-router-dom`, `@tanstack/react-query`, `tailwindcss`, `vitest`.
  3. Enable CORS in `backend/app/main.py` (`allow_origins=["http://localhost:5173"]`, `allow_credentials=True`).
  4. Build `/login` with **3 1-Click Demo buttons** (`Demo Physician`, `Demo Nurse`, `Demo Admin`) calling `POST /auth/demo-login` with `credentials: "include"`, plus a protected 3-route App Shell (`Patients`, `Console`, `Logout`).
* **Verify:** Click **Demo Physician** -> redirects to `/patients` -> refresh browser -> stays logged in -> click **Logout** -> back to `/login`.

---

### Checkpoint 6 — GitHub Actions CI & Clean PR *(~15 min)*
* Create a branch: `git checkout -b feat/day1-foundation`.
* Fill in `.github/workflows/ci.yml` to run `ruff check` + `pytest` (backend) and `npx tsc --noEmit` + `npm test` (frontend).
* Push and confirm the green CI checkmark on GitHub.

---

Start with **Checkpoint 1** right now — let me know once `http://localhost:6006` is up or if you hit any snag!