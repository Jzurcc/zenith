# OAuth2, OIDC & JWT — Starter Guide (FastAPI-Docs Style)

Security, authentication, and authorization normally sound intimidating.
There are dozens of acronyms (OAuth2, OIDC, JWT, PKCE, CSRF, Bearer, Scopes), and most guides dump RFC jargon on you before explaining what problem they actually solve.

Let's break every concept down in plain English — one small piece at a time.

---

## In a Hurry?

If you only remember **3 sentences**, remember these:
1. **OAuth2** is a standard for **delegated authorization** — letting an app access data *on your behalf* using a **token** instead of your password.
2. **OpenID Connect (OIDC)** sits on top of OAuth2 to answer **"Who is this user?"** (that's what *"Sign in with Google"* uses).
3. **JWT (JSON Web Token)** is just a **token format** — a tamper-proof JSON object signed by your server.

---

## Authentication vs. Authorization

These two words sound almost identical, so people mix them up constantly.

* **Authentication (AuthN):** *"Who are you?"*
  * Example: Logging in with your email and password, or signing in with Google.
* **Authorization (AuthZ):** *"What are you allowed to do?"*
  * Example: A `PHYSICIAN` can prescribe medications; a `NURSE` can view them, not prescribe them.

> **Tip:** Think of a hotel. Showing your ID at the front desk is **Authentication**. The plastic keycard they hand you — which opens Room 402 and the gym, but *not* the manager's office — is **Authorization**.

---

## The 4 Actors in OAuth2

Every OAuth2 diagram uses four official names. Here is what they actually mean:

| Official OAuth2 Term | Plain English | Example ("Sign in with Google") |
| :--- | :--- | :--- |
| **Resource Owner** | The human user | You |
| **Client** | The app asking for access | Your React + FastAPI app (Zenith) |
| **Authorization Server** | The service that verifies you and mints tokens | Google Auth (or your own FastAPI `/auth` routes) |
| **Resource Server** | The API holding the protected data | Google Calendar API (or your FastAPI `/patients` routes) |

> **Note:** In a first-party app like **Zenith**, your FastAPI backend acts as **both** the Authorization Server and the Resource Server. That's completely normal!

---

## The Keys, Tokens & Parameters You'll See Everywhere

### 1. Tokens
* **`access_token`:** Your short-lived hotel keycard (usually expires in **15–60 minutes**). You send it on every API request to prove you have permission.
* **`refresh_token`:** A long-lived ticket (days/weeks) stored securely. When your `access_token` expires, your app trades the `refresh_token` for a fresh `access_token` so the user isn't kicked out to `/login` every 15 minutes.
* **`id_token` *(OIDC only)*:** A JWT containing user profile info (`sub` user ID, `email`, `name`). OAuth2 alone does *not* define an `id_token` — **OpenID Connect** adds it.

### 2. JWT (JSON Web Token)
A JWT is just three Base64-encoded strings separated by dots:

```text
eyJhbGciOiJIUzI1NiJ9 . eyJzdWIiOiIxMjMiLCJyb2xlIjoiUEhZU0lDSUFOIn0 . SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c
└───── Header ─────┘   └─────────────── Payload ───────────────┘   └────────────── Signature ──────────────┘
```

* **Header:** Which signing algorithm was used (e.g., `HS256` or `RS256`).
* **Payload (Claims):** Plain JSON data like `{"sub": "user-uuid", "role": "PHYSICIAN", "exp": 1735000000}`.
* **Signature:** A cryptographic hash of `Header + Payload + JWT_SECRET`. If anyone edits `"role": "ADMIN"` in the payload, the signature breaks and your backend rejects it!

> **Warning:** A JWT is **signed, NOT encrypted**! Anyone can Base64-decode the payload and read it. Never put passwords or sensitive PHI inside a JWT payload.

### 3. OAuth2 Keys & Security Parameters
* **`client_id`:** Public identifier for your app (safe to put in frontend code).
* **`client_secret`:** Private password for your backend app (**never** put in React/frontend code!).
* **`redirect_uri`:** The exact callback URL the Authorization Server is allowed to send the user back to after login.
* **`state`:** A random string your app generates before redirecting to Google/GitHub and checks on return — prevents **CSRF** attacks.
* **`code_verifier` & `code_challenge` (PKCE):** A one-time secret + its SHA-256 hash used by public apps (React/mobile) so an attacker who intercepts the login redirect still cannot steal the token.

---

## OAuth2 Flows (Which Ones Are Modern vs. Obsolete)

OAuth2 defines several ways ("flows" or "grant types") to get a token. You only need to know **4**:

### 1. Authorization Code + PKCE *(The Modern Standard)*
Used for **"Sign in with Google / GitHub"** and any modern SPA/mobile app talking to a third-party auth provider.

```mermaid
sequenceDiagram
    participant User as User (Browser)
    participant App as Your App (Client)
    participant Auth as Auth Server (e.g. Google)

    User->>App: Click "Sign in with Google"
    App->>User: Redirect to Google with client_id + state + code_challenge
    User->>Auth: Log in & click "Allow"
    Auth->>User: Redirect back to /callback?code=XYZ&state=...
    User->>App: Send temporary one-time code=XYZ
    App->>Auth: Backend swaps code=XYZ + code_verifier (+ client_secret)
    Auth->>App: Returns access_token + id_token + refresh_token
```

Why the extra step with a temporary `code`? Because the browser URL bar is unsafe — the actual tokens are exchanged **back-channel** (server-to-server) and never appear in the URL.

### 2. Client Credentials Flow *(Machine-to-Machine)*
No human user is involved. One backend service authenticates to another using `client_id` + `client_secret` to get an `access_token`.
* **Real healthcare example:** A nightly hospital cron job syncing HL7 FHIR Bundles into Zenith.

### 3. Resource Owner Password Flow *(First-Party Login)*
The user types their email + password directly into **your own** `/login` form, and your backend verifies it and returns a token.
* **Note:** FastAPI's official security tutorial uses `OAuth2PasswordBearer` for this because it integrates cleanly with Swagger's **"Authorize" lock button**.
* In **OAuth 2.1**, this flow is officially deprecated for *third-party* apps, **but** direct email/password login -> JWT cookie is still completely standard for your own first-party app (like Zenith!).

### 4. Implicit Flow *(Dead — Do Not Use)*
An old browser flow that returned `access_token` directly in the URL hash (`#access_token=...`). Replaced completely by **Authorization Code + PKCE**.

---

## Scopes (Fine-Grained Permissions)

A **scope** is just a string label attached to a token describing *what* it can do.
* In GitHub: `read:user`, `repo`.
* In **Zenith (SMART on FHIR v2)**: `<context>/<Resource>.<cruds>`:
  * `user/Patient.rs` -> Can **r**ead and **s**earch Patients.
  * `user/MedicationRequest.cru` -> Can **c**reate, **r**ead, and **u**pdate Medications.
  * `user/AuditEvent.rs` -> Can **r**ead and **s**earch Audit logs.

Inside FastAPI, you don't check `if user.role == "PHYSICIAN"` everywhere — you check **scopes**:
```python
@router.post("/documents/{doc_id}/approve")
async def approve_document(
    user: User = Depends(require_scope("DocumentReference.u")),
):
    ...
```

---

## Where Should React Store the Token? *(Top Interview Question)*

You have two choices in a browser, and one is much safer:

| Storage | Pros | Cons |
| :--- | :--- | :--- |
| **`localStorage`** | Easy (`Authorization: Bearer <token>`) | **Vulnerable to XSS.** Any malicious JS script on your page can run `localStorage.getItem("token")` and steal it. |
| **HTTP-Only Cookie** *(Zenith's choice)* | JavaScript **cannot** read it (`httponly=True`). Browser attaches it automatically when `fetch(..., { credentials: "include" })` is called. | Requires proper `CORS` (`allow_credentials=True` + exact `allow_origins`, never `*`) and `samesite="lax"` (or `"none"` + `secure=True` across domains). |

> **Tip:** For Zenith, your FastAPI `/auth/login` and `/auth/demo-login` endpoints mint a signed **JWT** and store it in an **`httponly=True, samesite="lax"` cookie**. That gives you stateless JWT speed *plus* XSS protection!

---

## Official References to Bookmark

* [OAuth.net — OAuth 2.0 Simplified](https://oauth.net/2/) — cleanest plain-English hub for OAuth 2.0 & 2.1.
* [JWT.io Debugger](https://jwt.io/) — paste any JWT to inspect its decoded Header and Payload live.
* [FastAPI Security Tutorial (Password + JWT)](https://fastapi.tiangolo.com/tutorial/security/oauth2-jwt/) — step-by-step official FastAPI guide.
* [SMART on FHIR v2 Scopes Spec](https://hl7.org/fhir/smart-app-launch/scopes-and-launch-context.html) — the real healthcare OAuth2 scope standard.
