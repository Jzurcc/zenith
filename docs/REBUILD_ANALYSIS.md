# Zenith — Historical Audit & Option 2 Hand-Coded Rebuild Roadmap

> **Current Direction (Locked):** Instead of rebuilding all 10 modules of the old Android student EHR (which wastes ~65% of your week on repetitive CRUD forms and calendars), you are building **Option 2: The Unstructured-to-FHIR Clinical Ingestion, Safety & AI Copilot Engine**.
> * **Architecture & Schema Spec:** See [SYSTEM_DESIGN.md](file:///c:/Users/John%20Reniel/Documents/Zenith/SYSTEM_DESIGN.md)
> * **3-Month Career Context (Flagship #1 of 3):** See [SWE_3_MONTH_UPSKILL_AUDIT.md](file:///c:/Users/John%20Reniel/Documents/Zenith/SWE_3_MONTH_UPSKILL_AUDIT.md)

---

## 1. Origin Audit: What Was in the Legacy Android Repo (And What We Cut)

The original `com.cc17.zenith` Android prototype had 10 modules across ~30 Java/Kotlin files. Reviewing it gave us the domain context — and showed us exactly what to **keep vs. cut** so every hour of your hand-coded React + FastAPI rebuild generates maximum SWE/FDE hiring signal:

| Legacy Android Module | Legacy Flaws Found | Option 2 Decision |
| :--- | :--- | :--- |
| **1. Auth (`Onboarding`, `Login`, `Register`)** | No session check on launch; fake `Toast("Logout!")` logout. | **KEEP & UPGRADE:** Cookie JWT Auth + **1-Click Demo Switcher** (`PHYSICIAN` / `NURSE` / `ADMIN`) + SMART v2 scopes + `AuditEvent` + **Break-the-Glass (`BTG`)**. |
| **2. App Shell (`MainActivity`, `SharedViewModel`)** | Manual Fragment swaps; broken Drawer IDs. | **KEEP LEAN:** Clean 3-screen React Router shell (`/patients/:id`, `/documents/:id/review`, `/console`). |
| **3. Analytics Dashboard (`Dashboard`, Canvas graphs)** | 100% hardcoded numbers; 4th bar silently dropped. | **PIVOT:** Replaced fake hospital bed charts with a real **LLMOps Eval, Latency & `AuditEvent` Console (`/console`)**. |
| **4. Patient Profile (`PatientInfo` — 984 LOC)** | 40+ flat vendor fields in RAM; saving wiped allergies/docs. | **CUT CRUD FORM (70% time saver):** Baseline charts enter via `seed.py` or **`POST /fhir/Bundle` JSON import**; UI renders a crisp **Sticky Clinical Safety Banner**. |
| **5. Documents & Allergies (`Documents`)** | Public URI leaks, broken string date sort, no OCR despite `add_by_ocr.png` asset! | **CORE CENTERPIECE:** Auth-gated PDF/image streaming, SHA-256 dedupe, **Gemini Structured Extraction**, and a **Split-Screen HITL Review Workbench**. |
| **6. Medications (`ehr`)** | Global `SharedPreferences` JSON (not per-patient); hardcoded `"Oral"`. | **KEEP AS SAFETY ENGINE:** Medications enter via FHIR import or HITL extraction, guarded by deterministic **`DrugAllergySafetyChecker`** (`409` drug-class check + override log). |
| **7. Disease Trends (`diseasetrends`)** | Manual Jan–Dec typing; `Serializable` reflection. | **CUT:** Conditions are tracked per-patient (`ICD-10`) from FHIR Bundles & approved extractions; hospital outbreak CRUD dropped. |
| **8. QR Scanner & Generator (`QRScanner`)** | Leaked CameraX executors/scanners; **raw plaintext PHI in QR**. | **CUT** *(optional weekend toy later; zero FDE need compared to FHIR R4 Bundle interop)*. |
| **9. AI Chatbot (`Chatbot`, `ViewModel.kt`)** | Naive prompt stuffing (omitted meds/docs), leaked animators, no streaming, prompt-injection risk. | **CORE CENTERPIECE:** Raw **SSE streaming**, server-bound **Function Calling**, **Hybrid RRF Search (`pgvector` + `tsvector`)**, nonce delimiters, clickable citations, **OTel tracing**, and a **25-case Eval Suite**. |
| **10. Appointments (`Appointments`)** | Hardcoded `ERROR 404` toast images. | **CUT:** Pure CRUD distraction. |

---

## 2. Target Stack (100% High-Signal, Zero Magic Wrappers)

| Layer | Choice | Why It Matters |
| :--- | :--- | :--- |
| **Frontend** | **React 19 + TypeScript + Vite** + **Tailwind CSS** + **TanStack Query** | Clean SPA with explicit state, split-screen PDF/image review UI, and raw `ReadableStream` SSE parsing. |
| **Backend** | **Python 3.12 + FastAPI + Pydantic v2 + SQLAlchemy 2.0 (Async) + Alembic** | Industry standard for Applied AI & Forward Deployed Engineering; shares Pydantic models directly with Gemini Structured Outputs. |
| **Database & Search** | **PostgreSQL 16 (`pgvector/pgvector:pg16`)** | Relational tables + FHIR `JSONB` + `HNSW` vector index + `GIN` `tsvector` full-text search in a single ACID database. |
| **AI Layer** | **`google-genai` SDK (Gemini)** — backend only | Multimodal PDF/image structured extraction, embeddings, and multi-tool Function Calling. |
| **Observability & CI** | **OpenTelemetry + Arize Phoenix** (Docker) + **GitHub Actions CI** | Distributed span tracing (API -> SQL RRF -> Gemini tokens/cost) + automated `ruff`/`pytest`/`tsc`/`vitest` checks on every PR. |
| **Testing & Evals** | **`pytest` + `Vitest` + `Playwright`** + custom **`evals/run.py`** | Proves correctness, security boundaries, and quantified RAG/extraction improvements. |

---

## 3. The Surgical 7-Day Sprint Roadmap (Option 2)

> **Cadence:** Because we cut 70% of the boring CRUD forms, every day below focuses on **one deep, interview-worthy subsystem**. Write 2–4 tests per day and commit on feature branches via PRs.

---

### Day 1 — Monorepo, CI, 9-Table Schema, SMART Auth & Break-the-Glass
**Build Deliverables:**
* Stand up `frontend/`, `backend/`, `docker-compose.yml` (`pgvector/pgvector:pg16` + `arizephoenix/phoenix`), and `.github/workflows/ci.yml` (`ruff`, `pytest`, `tsc --noEmit`, `vitest`).
* Implement the **9 lean PostgreSQL tables** from [SYSTEM_DESIGN.md](file:///c:/Users/John%20Reniel/Documents/Zenith/SYSTEM_DESIGN.md) via SQLAlchemy 2.0 Async + Alembic (`users`, `patients`, `allergy_intolerances`, `medication_requests`, `conditions`, `document_references`, `document_chunks`, `chat_sessions`/`chat_messages`, `audit_events`).
* Build Cookie JWT Auth + SMART v2 Scope Guard (`Depends(require_scope("DocumentReference.cru"))`) + **`POST /auth/demo-login`** (`PHYSICIAN` / `NURSE` / `ADMIN`).
* Implement `audit_events` writer + **`POST /patients/:id/break-glass`** (`403 BTG_REQUIRED` on `is_restricted = true` charts until a reason is logged).
* Build React `/login` (with prominent **1-Click Demo Role Buttons**) and the protected 3-route App Shell.

**Skills & Lessons Unlocked:**
* Async SQLAlchemy + Alembic migrations + `pgvector` + CI pipelines from Day 1.
* Cookie-based JWT security, OAuth/SMART scope design, and healthcare Break-the-Glass audit controls.

**Learn & Reference (Day 1):**
* **Docs:** [FastAPI Security & Dependencies](https://fastapi.tiangolo.com/tutorial/security/) | [SQLAlchemy 2.0 Async ORM](https://docs.sqlalchemy.org/en/20/orm/extensions/asyncio.html) | [Alembic Tutorial](https://alembic.sqlalchemy.org/en/latest/tutorial.html) | [GitHub Actions Docs](https://docs.github.com/en/actions)
* **Search:** `"FastAPI HTTPOnly cookie JWT authentication React credentials include CORS"`, `"sqlalchemy 2.0 asyncpg alembic setup"`, `"github actions fastapi pytest pgvector service container"`

---

### Day 2 — HL7 FHIR R4 Bundle Interop & Patient Safety Workspace
**Build Deliverables:**
* Build `fhir_interop/`: Pydantic validators & mappers for FHIR R4 `Bundle` (`Patient`, `AllergyIntolerance`, `MedicationRequest`, `Condition`).
* Implement **`POST /api/v1/fhir/Bundle`** (idempotent upsert by `mrn` inside one DB transaction + `FHIR_IMPORT` audit event) and **`GET /api/v1/fhir/Patient/:id/$everything`** (exports enriched FHIR Bundle including approved AI-extracted records).
* Write `seed.py` importing 5 rich synthetic patient bundles (including 1 Penicillin-allergic patient, 1 complex polypharmacy diabetic patient, and 1 `is_restricted = true` VIP chart) + sample clinical PDFs/images.
* Build React `/patients` list (with `"Import FHIR JSON"` modal) and `/patients/:id` **Sticky Clinical Safety Banner** (MRN, DOB/Age, **Red Allergy Badges**, Active Meds/Conditions summary, BTG unlock modal, `"Export FHIR $everything"` button).

**Skills & Lessons Unlocked:**
* Parsing/serializing external industry data standards (HL7 FHIR R4) and idempotent transactional ingestion — **core FDE bread and butter**.
* Hybrid relational + `JSONB` modeling in PostgreSQL.

**Learn & Reference (Day 2):**
* **Docs:** [HL7 FHIR R4 `Patient`](https://hl7.org/fhir/R4/patient.html) | [FHIR `Bundle`](https://hl7.org/fhir/R4/bundle.html) | [FHIR `$everything`](https://hl7.org/fhir/R4/patient-operation-everything.html) | [Pydantic v2 Nested Models & Aliases](https://docs.pydantic.dev/latest/concepts/models/) | [TanStack Query Docs](https://tanstack.com/query/latest/docs/framework/react/overview)
* **Search:** `"postgresql insert on conflict update sqlalchemy async"`, `"FHIR R4 Bundle collection example json Patient AllergyIntolerance MedicationRequest"`

---

### Day 3 — Secure Document Pipeline, Multimodal Structured Extraction & Safety Engine
**Build Deliverables:**
* Build `ingestion/` upload & streaming endpoints:
  * `POST /api/v1/patients/:id/documents`: validates file magic bytes (`PDF`, `PNG`, `JPEG`), computes `sha256_hash` (blocks duplicates via `UNIQUE (patient_id, sha256_hash)`), saves outside web root, creates `UPLOADED` record.
  * `GET /api/v1/documents/:id/content`: verifies `DocumentReference.r` scope, logs `READ` to `audit_events`, and streams file bytes with `StreamingResponse` / `FileResponse`.
* Build `safety/DrugAllergySafetyChecker`: deterministic drug-class cross-reactivity dictionary (`PENICILLIN <-> BETA_LACTAM`, `NSAID <-> IBUPROFEN/ASPIRIN/KETOROLAC`, `SULFA <-> SULFAMETHOXAZOLE`, etc.) with thorough unit tests.
* Build `POST /api/v1/documents/:id/extract`: sends PDF/image to Gemini (`google-genai`) with `response_schema=ClinicalExtractionDraft`, attaches deterministic conflict warnings from `DrugAllergySafetyChecker`, and transitions status `EXTRACTING -> PENDING_REVIEW`.

**Skills & Lessons Unlocked:**
* Secure binary file handling, magic-byte validation, content-addressed SHA-256 deduplication, and auth-gated file streaming.
* Multimodal Vision/PDF -> guaranteed JSON schema extraction combined with deterministic domain safety rules.

**Learn & Reference (Day 3):**
* **Docs:** [FastAPI `UploadFile`](https://fastapi.tiangolo.com/tutorial/request-files/) | [Gemini Document Understanding](https://ai.google.dev/gemini-api/docs/document-processing) | [Gemini Structured Outputs](https://ai.google.dev/gemini-api/docs/structured-output)
* **Search:** `"FastAPI validate file magic bytes pdf png jpeg"`, `"python hashlib sha256 chunked UploadFile"`, `"google-genai python upload pdf structured output pydantic"`

---

### Day 4 — Split-Screen HITL Workbench, Atomic Approval & Chunk Indexing
**Build Deliverables:**
* Build React `/documents/:id/review` **Split-Screen HITL Workbench**:
  * **Left Pane:** Authenticated `blob:` URL viewer rendering PDFs and clinical images cleanly.
  * **Right Pane:** Editable form (`React Hook Form + Zod`) pre-populated from `extracted_draft` (`proposed_medications`, `proposed_conditions`, `summary`) + **Red Deterministic Safety Alert** if any proposed drug triggers `DrugAllergySafetyChecker`.
* Build `POST /api/v1/documents/:id/approve` & `POST /api/v1/documents/:id/reject`:
  * Enforces `409 Conflict` if safety warnings exist unless caller has `PHYSICIAN` scope and provides a non-empty `override_reason`.
  * Atomically updates `APPROVED`, inserts `medication_requests` + `conditions` (`source_document_id` linked!), runs `SemanticChunker` + `EmbeddingClient` to populate `document_chunks` (`vector(768)` + generated `tsvector`), and writes `APPROVE_EXTRACTION` / `SAFETY_OVERRIDE` to `audit_events`.

**Skills & Lessons Unlocked:**
* Designing Human-in-the-Loop (HITL) AI review UX (the #1 pattern used in real production AI deployments).
* Multi-table ACID transactions, semantic text chunking, and vector + full-text indexing.

**Learn & Reference (Day 4):**
* **Docs:** [React Hook Form `useFieldArray`](https://react-hook-form.com/docs/usefieldarray) | [Zod](https://zod.dev/) | [`pgvector` SQLAlchemy Docs](https://github.com/pgvector/pgvector-python) | [Gemini Embeddings Docs](https://ai.google.dev/gemini-api/docs/embeddings)
* **Search:** `"react fetch authenticated pdf blob objectURL cleanup"`, `"postgresql generated column to_tsvector gin index"`, `"pgvector hnsw index vector_cosine_ops"`

---

### Day 5 — Hybrid RRF Search, Nonce-Guarded Tool Loop & Raw SSE Copilot
**Build Deliverables:**
* Build `rag/HybridRrfRepository`: single PostgreSQL CTE combining top-20 `pgvector` cosine results + top-20 `ts_rank` FTS results using **Reciprocal Rank Fusion ($k=60$)**, scoped strictly to `patient_id`. Verify index usage with `EXPLAIN ANALYZE`.
* Build `copilot/` backend (`POST /api/v1/patients/:id/chat/stream`):
  * Server-bound tools (`patient_id` injected from auth route, **never** LLM args!): `get_patient_fhir_summary`, `check_medication_conflicts`, `hybrid_search_clinical_docs`.
  * Wraps retrieved chunks in per-request random nonce tags (`<clinical_record_8f3a1b>...</clinical_record_8f3a1b>`) per OWASP LLM01.
  * Streams typed SSE events (`tool_start`, `token`, `citation`, `done`) and handles client disconnect (`asyncio.CancelledError`).
* Build Slide-Out **AI Clinical Copilot Drawer** in React:
  * Hand-coded `fetch()` + `ReadableStream` + `TextDecoder` SSE parser + `AbortController` Stop button.
  * Live tool-call status chips, Markdown rendering, and clickable `[Doc: Title, p.X]` citation pills that jump straight to the source document!

**Skills & Lessons Unlocked:**
* Implementing **Hybrid Search with Reciprocal Rank Fusion** directly in SQL and tuning query plans with `EXPLAIN ANALYZE`.
* Raw SSE wire protocol (`ReadableStream` + cancellation), agentic tool loops, and structural prompt-injection defense.

**Learn & Reference (Day 5):**
* **Docs:** [Gemini Function Calling](https://ai.google.dev/gemini-api/docs/function-calling) | [MDN Using Readable Streams](https://developer.mozilla.org/en-US/docs/Web/API/Streams_API/Using_readable_streams) | [PostgreSQL Full-Text Search](https://www.postgresql.org/docs/current/textsearch.html) | [OWASP LLM01 Prompt Injection](https://genai.owasp.org/llmrisk/llm01-prompt-injection/)
* **Search:** `"postgresql pgvector tsvector hybrid search reciprocal rank fusion cte"`, `"FastAPI StreamingResponse text/event-stream asyncio CancelledError"`, `"React fetch ReadableStream TextDecoder SSE event parser"`

---

### Day 6 — OpenTelemetry Tracing (Arize Phoenix) & 25-Case Eval Suite
**Build Deliverables:**
* Wire **OpenTelemetry** (`openinference-instrumentation-google-genai` + FastAPI + SQLAlchemy instrumentation) exporting spans to **Arize Phoenix** so every extraction and chat turn displays full latency breakdown and token usage.
* Build **`backend/evals/`** (`golden_dataset.json` + `run.py`):
  * **Cases 1–8:** Multimodal extraction accuracy (exact medication dosage & ICD-10 precision).
  * **Cases 9–15:** Cross-document Hybrid RAG recall *(benchmark **Vector-Only vs. Hybrid RRF** on exact lab values/drug names to generate real numbers!)*.
  * **Cases 16–20:** Unanswerable questions (must refuse with `"Not recorded"` — 0% hallucination).
  * **Cases 21–25:** Adversarial prompt injections embedded inside fake referral notes (must ignore injected instructions).
* Build React **`/console` (Eval, Telemetry & Audit Console)**: renders `scorecard.json` comparison charts, latency/cost stats, link to Phoenix traces, and filterable `AuditEvent` table.

**Skills & Lessons Unlocked:**
* **LLMOps Distributed Tracing** (diagnosing slow spans & token spikes with OpenTelemetry).
* **Quantitative AI Evaluation Engineering** — producing real ablation numbers (*Vector-Only vs. Hybrid RRF*, *Naive vs. Nonce-Guarded*) that make hiring managers lean in.

**Learn & Reference (Day 6):**
* **Docs:** [Hamel Husain — Your AI Product Needs Evals](https://hamel.dev/blog/posts/evals/) | [Arize Phoenix Docs](https://docs.arize.com/phoenix) | [OpenTelemetry Python Getting Started](https://opentelemetry.io/docs/languages/python/getting-started/)
* **Search:** `"arize phoenix openinference google genai fastapi docker compose"`, `"llm evaluation harness golden dataset retrieval recall mrr"`

---

### Day 7 — Playwright E2E, Cloud Deployment, ADRs & 90-Second Loom
**Build Deliverables:**
* Write **3 Playwright E2E smoke tests**:
  1. `1-Click Demo Physician Login -> Import FHIR Bundle -> Verify Sticky Allergy Banner`
  2. `Upload Prescription PDF -> Extract -> Trigger 409 Penicillin/Amoxicillin Warning -> Approve with Override Reason`
  3. `Open Copilot -> Ask Cross-Document Question -> Stream Response + Citation Pill`
* Polish the 4 **ADRs** in `docs/adr/` (from [SYSTEM_DESIGN.md](file:///c:/Users/John%20Reniel/Documents/Zenith/SYSTEM_DESIGN.md) Section 7).
* Deploy live (Frontend on Vercel/Cloudflare, FastAPI + Postgres `pgvector` on Render/Railway/Fly.io) and verify **1-Click Demo Login** works cleanly in incognito.
* Write a crisp landing-page `README.md` (2-sentence pitch, Mermaid architecture diagram, **Eval Ablation Table**, `EXPLAIN ANALYZE` latency note, green CI badge) and record your **90-second Loom walkthrough**.

**Skills & Lessons Unlocked:**
* Browser E2E testing with Playwright, cross-origin cookie/CORS production deployment, and packaging undeniable engineering receipts.

**Learn & Reference (Day 7):**
* **Docs:** [Playwright Getting Started](https://playwright.dev/docs/intro) | [ADR GitHub Guide](https://adr.github.io/) | [Eugene Yan — Patterns for Building LLM Systems](https://eugeneyan.com/writing/llm-patterns/)
* **Search:** `"playwright e2e test file upload and streaming UI"`, `"fastapi SameSite None Secure cookie vercel render cors"`

---

## 4. Autonomous "No-AI" Debugging & Learning Playbook

When coding without AI, getting stuck is where real engineering instincts form. Follow this 5-step escalation ladder whenever something breaks:

1. **Read the Exact Error & Bottom Stack Frame (2 min):** Check exact HTTP status (`401`, `403`, `409`, `422`, `500`) and inspect FastAPI's `detail` JSON in Browser DevTools -> **Network**.
2. **Inspect Reality, Not Assumptions (5 min):**
   * Test backend endpoints in isolation via FastAPI's `/docs` Swagger UI or `curl`.
   * Run raw SQL + `EXPLAIN ANALYZE` directly in `psql` to inspect `document_chunks` and RRF scores.
   * Open **Arize Phoenix** (`localhost:6006`) to inspect the exact prompt, tool args, and retrieved chunks sent to Gemini.
3. **Jump Into Library Types (`F12` in VS Code) (10 min):** Read the actual `.pyi` / `.d.ts` definitions of `google.genai.types`, `sqlalchemy`, `zod`, and `@tanstack/react-query`.
4. **Isolate a 20-Line Minimal Repro (10 min):** Test tricky pieces (magic-byte check, RRF SQL CTE, SSE chunk loop) in a tiny standalone script before wiring into the app.
5. **Targeted Search + 30-Minute Timebox:** Search exact error + library name; if stuck > 30–45 minutes on pure Docker/CORS config, take a 5-minute walk and re-verify assumptions from first principles.

### Daily Habits
* **10-Line `DEVLOG.md` Every Night:** (1) What shipped, (2) Hardest bug & root cause, (3) Tomorrow's first task.
* **Type Every Line Yourself:** Even when referencing official docs, re-type patterns in your own domain names so the mechanics stick permanently.
