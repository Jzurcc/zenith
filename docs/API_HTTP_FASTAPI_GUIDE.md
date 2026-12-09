# APIs, HTTP/HTTPS & FastAPI — Shorthand Guide

Most tutorials treat HTTP and FastAPI like a pile of disconnected rules.
In reality, an API is just **structured messages sent over the network**, and FastAPI is a clean translator between **HTTP envelopes** and **Python type hints**.

---

## In a Hurry?

If you only remember **3 sentences**, remember these:
1. **An API** is a contract defining what requests a server accepts and what responses it sends back.
2. **HTTP / HTTPS** is the standard "envelope" format browsers and servers use to send those messages (`HTTPS` = `HTTP` encrypted with TLS so nobody on the Wi-Fi can read your cookies or passwords).
3. **FastAPI** reads your Python **type hints** to automatically parse the HTTP envelope, validate inputs, inject dependencies (`Depends`), and generate `/docs`.

---

## Part 1: Anatomy of an HTTP / HTTPS Request

Every HTTP request sent from React (`fetch`) to your backend has **4 parts**:

```text
POST https://api.zenith.dev/api/v1/patients/123/documents?notify=true
├── Headers:
│     Content-Type: application/json
│     Cookie: access_token=eyJ...
└── Body:
      {"title": "Blood Lab Report", "doc_category": "LAB_RESULT"}
```

1. **Method:** The verb describing the action (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`).
2. **URL (Path + Query):**
   * **Path parameter (`/patients/123`):** Identifies a *specific* resource (`123`).
   * **Query parameter (`?notify=true&limit=20`):** Optional filters, search, or sorting after `?`.
3. **Headers:** Key-value metadata about the request (content format, auth cookies, CORS `Origin`).
4. **Body:** The actual data payload (JSON or uploaded file). Sent on `POST`/`PUT`/`PATCH` — **never on `GET`**.

---

### The 5 HTTP Methods

| Method | Purpose | Has Body? | Idempotent?* |
| :--- | :--- | :--- | :--- |
| **`GET`** | Read / search data (never mutates state) | No | Yes |
| **`POST`** | Create a new resource or trigger an action (`/login`, `/extract`) | Yes | No (unless guarded) |
| **`PUT`** | Replace an entire resource (or upsert) | Yes | Yes |
| **`PATCH`** | Partially update specific fields (`review_status = 'APPROVED'`) | Yes | Yes |
| **`DELETE`** | Delete a resource | No | Yes |

> **\*Tip (Interview Favorite — Idempotency):** An operation is **idempotent** if calling it 5 times has the exact same database effect as calling it once (`PUT` / `DELETE` are naturally idempotent; plain `POST` creates 5 duplicate rows unless you guard it with `ON CONFLICT` or a `sha256_hash`).

---

### The Only 9 HTTP Status Codes You Actually Need

* **`2xx` = Success**
  * **`200 OK`** — Standard success (`GET`, `PATCH`, `POST` action).
  * **`201 Created`** — A brand-new database row was created.
  * **`204 No Content`** — Succeeded, nothing to return (e.g., `DELETE` or `logout`).
* **`4xx` = Client Error (Caller's Fault)**
  * **`400 Bad Request`** — Malformed request or invalid business input.
  * **`401 Unauthorized`** — *"Who are you?"* (Not logged in / expired cookie — despite the name, it means **unauthenticated**!).
  * **`403 Forbidden`** — *"I know who you are, and you're not allowed."* (e.g., `NURSE` trying a `PHYSICIAN`-only route, or `BTG_REQUIRED`).
  * **`404 Not Found`** — That UUID/route doesn't exist.
  * **`409 Conflict`** — State conflict (duplicate file hash, duplicate email, or **Drug–Allergy safety block**!).
  * **`422 Unprocessable Entity`** — **FastAPI's automatic Pydantic error** (e.g., sent a string where an `int` was required, or missing a required JSON field).
* **`5xx` = Server Error (Your Backend Crashed)**
  * **`500 Internal Server Error`** — Unhandled Python exception or DB crash.

---

## Part 2: FastAPI's Core Trick (Type Hints -> HTTP)

FastAPI decides **where** to read each parameter from purely by looking at its **Python type hint**:

```python
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel

router = APIRouter(prefix="/api/v1/patients", tags=["patients"])

# 1. Pydantic Schema = JSON Body shape
class BreakGlassRequest(BaseModel):
    reason: str

class BreakGlassResponse(BaseModel):
    patient_id: str
    unlocked: bool

# 2. Path Operation (Endpoint)
@router.post(
    "/{patient_id}/break-glass",          # {patient_id} in URL -> Path Param
    response_model=BreakGlassResponse,    # Filters & documents output JSON
    status_code=status.HTTP_200_OK,
)
async def break_the_glass(
    patient_id: str,                      # Matches {patient_id} -> Path Param
    notify_admin: bool = True,            # Not in URL + primitive type -> Query Param (?notify_admin=true)
    body: BreakGlassRequest,              # Pydantic BaseModel -> JSON Request Body
    db: AsyncSession = Depends(get_db),   # Depends(...) -> Injected before route runs
):
    if not body.reason.strip():
        raise HTTPException(status_code=400, detail="Emergency reason is required")
    return {"patient_id": patient_id, "unlocked": True}
```

### Summary of FastAPI's Parameter Rules
| Parameter Style | Where FastAPI Reads It From |
| :--- | :--- |
| Matches `{name}` in path | **URL Path** (`/patients/123`) |
| `int`, `str`, `bool` not in path | **URL Query** (`?limit=20&q=alvarez`) |
| Subclass of `BaseModel` | **JSON Request Body** |
| `UploadFile` | **Multipart File Upload** |
| `Cookie()` / `Header()` | **HTTP Cookie / HTTP Header** |
| `Depends(fn)` | **Runs `fn()` first** and passes you its return value |

---

## Part 3: The 5 FastAPI Patterns You'll Use Daily

### 1. Separate `Request`, `Response`, and `DB` Models
Never return a raw SQLAlchemy `User` object straight from an endpoint — you might accidentally leak `password_hash`!
* **SQLAlchemy Model (`models.py`):** Defines the PostgreSQL table.
* **Pydantic Schemas (`schemas.py`):** Define what JSON comes **in** (`UserCreate`) and goes **out** (`UserRead`).

```python
from uuid import UUID
from pydantic import BaseModel, ConfigDict

class UserRead(BaseModel):
    id: UUID
    email: str
    practitioner_role: str

    # Modern Pydantic v2 (replaces old v1 `class Config: orm_mode = True`)
    model_config = ConfigDict(from_attributes=True)
```
`from_attributes=True` lets FastAPI convert a SQLAlchemy object (`user.email`) directly into safe JSON!

### 2. `Depends(...)` (Dependency Injection)
`Depends` is FastAPI's superpower. It is just a regular function that runs **before** your endpoint:
* Need a database session? `db: AsyncSession = Depends(get_db)`
* Need the logged-in user from the JWT cookie? `user: User = Depends(get_current_user)`
* Need a SMART scope check? `user: User = Depends(require_scope("MedicationRequest.c"))`

If `require_scope` raises `HTTPException(status_code=403)`, FastAPI **stops immediately** and never even enters your route function.

### 3. `APIRouter` (Multi-File Organization)
* Every domain folder (`app/iam/router.py`, `app/patients/router.py`, `app/ingestion/router.py`) creates `router = APIRouter(prefix=..., tags=[...])`.
* `app/main.py` stays tiny and just wires them together with `app.include_router(...)`.

### 4. `async def` vs. `def`
* Use **`async def`** whenever you `await` async libraries inside the route (`AsyncSession`, `httpx.AsyncClient`, `google-genai` async calls).
* **Warning:** Never call slow synchronous blocking code (like `time.sleep(5)` or synchronous `requests.get()`) inside an `async def` route — it freezes FastAPI's entire event loop for all users!

### 5. Modern Startup/Shutdown (`lifespan`)
> **Modern vs. Obsolete:** `@app.on_event("startup")` is **deprecated**. Use an async `lifespan` context manager in `main.py` when you need startup/shutdown hooks (like OpenTelemetry setup or closing DB pools):

```python
from contextlib import asynccontextmanager
from fastapi import FastAPI

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Runs ONCE when server boots (before accepting requests)
    yield
    # Runs ONCE when server shuts down (cleanup)

app = FastAPI(title="Zenith Clinical AI Engine", lifespan=lifespan)
```

---

## Official References & Exact Searches

* **Docs:**
  * [MDN — An Overview of HTTP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview)
  * [MDN — HTTP Response Status Codes](https://developer.mozilla.org/en-US/docs/Web/HTTP/Status)
  * [FastAPI Tutorial — Path, Query & Body](https://fastapi.tiangolo.com/tutorial/)
  * [FastAPI Dependencies Guide](https://fastapi.tiangolo.com/tutorial/dependencies/)
  * [FastAPI Lifespan Events](https://fastapi.tiangolo.com/advanced/events/)
* **Exact Search Queries:**
  * `"fastapi pydantic v2 from_attributes sqlalchemy async"`
  * `"fastapi dependency injection cookie jwt authentication"`
  * `"http 401 vs 403 difference"`
