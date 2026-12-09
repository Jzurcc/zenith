# PostgreSQL & `pgvector` Setup Task List (Zenith)

A plain-English, step-by-step **self-guided task list** for setting up Zenith's PostgreSQL database yourself. No full copy-paste code — instead, every stage gives you the **exact goal**, the **keywords/tools to look up**, and **how to verify** it worked.

*(References already in your repo: [SQLALCHEMY_ALEMBIC_PGVECTOR_REFERENCE.md](SQLALCHEMY_ALEMBIC_PGVECTOR_REFERENCE.md) for generic syntax & procedures, [SQL_POSTGRES_PGVECTOR_GUIDE.md](SQL_POSTGRES_PGVECTOR_GUIDE.md) for SQL concepts, and [SYSTEM_DESIGN.md](SYSTEM_DESIGN.md) Section 4 for Zenith's 9 tables.)*

---

## Already Done in Your Repo
- [x] `docker-compose.yml` defines `db` (`pgvector/pgvector:pg16`, port `5432`, `pg_data` volume, healthcheck).
- [x] `backend/app/database.py` defines `engine`, `AsyncSessionLocal`, `Base`, and `get_db()`.

---

## Stage 1 — Start Postgres & Enable `pgvector`

**Tasks:**
1. Boot the `db` and `phoenix` containers in the background using Docker Compose.
2. Check that `DATABASE_URL` in `backend/.env` matches `POSTGRES_USER`, `POSTGRES_PASSWORD`, and `POSTGRES_DB` in `docker-compose.yml` (`zenith` / `zenith_dev` / `zenith`).
3. Connect to Postgres inside the `db` container using `psql` and enable the `vector` extension.

**What to look up / search:**
- `docker compose exec psql` (running a Postgres command inside a running Docker container)
- `pgvector CREATE EXTENSION vector` (official `pgvector` GitHub README -> *Getting Started*)
- `psql meta-commands \dx \dt \d` (how to list extensions, tables, and table columns in `psql`)

**Verify:**
- `docker compose ps` shows `zenith-db` as **`Up (healthy)`**.
- Running `\dx` in `psql` lists **`vector`**.

---

## Stage 2 — Prove FastAPI Can Talk to Postgres

**Tasks:**
1. Update `GET /health` in `backend/app/main.py` to open a database session with `Depends(get_db)` and run `SELECT 1`.

**What to look up / search:**
- `SQLAlchemy 2.0 async session execute text("SELECT 1")`
- `FastAPI Depends(get_db) AsyncSession`

**Verify:**
- Calling `/health` (or your check) returns `200 OK` while `zenith-db` is running, and fails if you stop `zenith-db`.

---

## Stage 3 — Define the Database Tables in Python (SQLAlchemy Models)

**Tasks:**
Create a `models.py` inside each feature folder (every model inherits from `Base` in `backend/app/database.py`), following the columns in [SYSTEM_DESIGN.md](SYSTEM_DESIGN.md) Section 4:

1. **`backend/app/iam/models.py`** -> `users`
2. **`backend/app/patients/models.py`** -> `patients`, `allergy_intolerances`, `medication_requests`, `conditions`
3. **`backend/app/ingestion/models.py`** -> `document_references` (with a unique constraint on `(patient_id, sha256_hash)`) and `document_chunks` (with a 768-dim vector column, a generated `tsvector` column, and HNSW / GIN / B-Tree indexes)
4. **`backend/app/copilot/models.py`** -> `chat_sessions`, `chat_messages`
5. **`backend/app/audit/models.py`** -> `audit_events`

**What to look up / search:**
- `SQLAlchemy 2.0 DeclarativeBase Mapped mapped_column` (modern typed column syntax)
- `SQLAlchemy PostgreSQL UUID JSONB DateTime server_default` (`sqlalchemy.dialects.postgresql`)
- `SQLAlchemy ForeignKey ondelete="CASCADE"` and `UniqueConstraint` (`__table_args__`)
- `pgvector SQLAlchemy Vector(768)` and `HNSW index vector_cosine_ops` (`pgvector-python` GitHub README -> *SQLAlchemy*)
- `SQLAlchemy Computed TSVECTOR generated always as stored` and `GIN index`

**Verify:**
- Running a quick Python one-liner that imports all five `models.py` files and prints `list(Base.metadata.tables.keys())` outputs all **10** physical tables with zero import errors.

---

## Stage 4 — Set Up Async Alembic (Database Migrations)

Think of Alembic as **Git for your database tables** — it compares your Python models against Postgres and writes versioned migration files.

**Tasks:**
1. Initialize Alembic with its **async template** inside `backend/`.
2. Update `backend/alembic/env.py` so it:
   - pulls the database URL from `app.config.settings.database_url` (instead of hardcoding it in `alembic.ini`),
   - imports **all five** `models.py` files so `Base.metadata` knows about every table,
   - sets `target_metadata = Base.metadata`.
3. Auto-generate your initial migration file, **read it carefully** (make sure `pgvector` imports, indexes, and constraints look right), and apply it to Postgres.

**What to look up / search:**
- `alembic init -t async alembic` (official Alembic docs -> *Using Asyncio with Alembic*)
- `alembic env.py set_main_option sqlalchemy.url`
- `alembic revision --autogenerate` and `alembic upgrade head`
- `pgvector alembic autogenerate` (note: you often need `import pgvector` at the top of the generated migration file!)

**Verify:**
- Running `\dt` in `psql` lists all 10 Zenith tables plus `alembic_version`.
- Running `\d document_chunks` shows the `vector(768)` column, `tsvector` column, and indexes.

---

## Stage 5 — Seed Your 3 Sandbox Clinicians & Wire Real Auth

Right now `backend/app/iam/security.py` keeps the 3 demo clinicians in a hardcoded dictionary.

**Tasks:**
1. Write a repeatable seed script (e.g., `backend/app/seed.py`) that hashes passwords with Argon2 and inserts the 3 sandbox clinicians (`PHYSICIAN`, `NURSE`, `ADMIN`) into `users` if they aren't already there.
2. Add `POST /api/v1/auth/register` and `POST /api/v1/auth/login` in `backend/app/iam/router.py` backed by Postgres (`Depends(get_db)`).
3. Create a small `log_audit_event(...)` helper in `backend/app/audit/` so auth/clinical actions save real rows into `audit_events`.

**What to look up / search:**
- `pwdlib PasswordHash argon2 hash verify` (you already have `pwdlib[argon2]` in `requirements.txt`)
- `SQLAlchemy 2.0 async select where scalar_one_or_none`
- `SQLAlchemy async session add commit refresh`
- `PostgreSQL INSERT ON CONFLICT DO NOTHING SQLAlchemy` (makes seeding safe to run more than once)

**Verify:**
- `SELECT email, practitioner_role FROM users;` in `psql` shows your 3 clinicians.
- Logging in via `/api/v1/auth/login` sets the cookie and persists on browser refresh.
- `SELECT action, resource_type FROM audit_events;` shows recorded rows.

---

## Stage 6 — Clean-Room Repeatability Check

**Tasks:**
1. Confirm your migrations work cleanly end-to-end (downgrade & re-upgrade, or reset volume + re-run `alembic upgrade head` + seed).
2. Run `ruff check .` and `pytest` in `backend/`.
3. Commit your models, migration, and auth/audit updates on your feature branch (double-check `backend/.env` is NOT staged).

**What to look up / search:**
- `alembic downgrade base` and `alembic upgrade head`
- `pytest-asyncio FastAPI async database tests` (for testing DB routes cleanly in `pytest`)
