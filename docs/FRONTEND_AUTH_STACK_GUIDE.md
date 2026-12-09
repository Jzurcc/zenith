# Checkpoint 5 Stack & Concept Guide (Frontend + Cookie Auth)

A conceptual study guide for everything introduced in **Checkpoint 5** (React + TypeScript + Vite + TanStack Query + React Router + Tailwind v4 + Cookie-JWT Auth). You do **not** need to memorize syntax — focus on the mental models below so you can read, debug, and extend the stack confidently in Day 2 and beyond.

> **Already covered in other repo guides:**
> - HTTP, REST, FastAPI & Pydantic -> [API_HTTP_FASTAPI_GUIDE.md](API_HTTP_FASTAPI_GUIDE.md)
> - OAuth2, JWTs & SMART Scopes -> [OAUTH2_GUIDE.md](OAUTH2_GUIDE.md)
> - Postgres & `pgvector` -> [SQL_POSTGRES_PGVECTOR_GUIDE.md](SQL_POSTGRES_PGVECTOR_GUIDE.md)
> - Docker & Compose -> [DOCKER_GUIDE.md](DOCKER_GUIDE.md)

---

## 1. Browser Auth: `HttpOnly` Cookies, CORS & Dev Proxies

### The Mental Model
When your React app (`localhost:5173`) talks to FastAPI (`127.0.0.1:8000`), the browser treats them as **two different origins** (different ports). Three mechanisms work together to keep sessions secure:
- **`HttpOnly` Cookie (`zenith_access_token`):** FastAPI sets the JWT inside a cookie that JavaScript **cannot read** (`document.cookie` won't see it). This protects sessions from XSS attacks, unlike storing tokens in `localStorage`.
- **`credentials: "include"`:** Tells `fetch()` to attach cookies on API requests.
- **CORS + Vite Dev Proxy:** Browsers block cross-origin requests by default. FastAPI's `CORSMiddleware` allows `localhost:5173`, and Vite's `/api` proxy forwards `/api/*` to `127.0.0.1:8000` so dev requests look same-origin and `SameSite=Lax` cookies work smoothly.

### Where It Lives in Zenith
- [backend/app/iam/security.py](../backend/app/iam/security.py) — JWT signing, `HttpOnly` cookie helpers, `get_current_user`
- [backend/app/main.py](../backend/app/main.py) — `CORSMiddleware`
- [frontend/vite.config.ts](../frontend/vite.config.ts) — `/api` proxy
- [frontend/src/lib/apiClient.ts](../frontend/src/lib/apiClient.ts) — `apiFetch()` with `credentials: 'include'`

### What to Read / Watch
- **MDN Docs:** *"Using HTTP cookies"* (focus on `HttpOnly`, `SameSite`, `Secure`) and *"Cross-Origin Resource Sharing (CORS)"*
- **YouTube searches:**
  - `"HttpOnly cookies vs localStorage JWT explained"`
  - `"CORS explained in 5 minutes"`
  - `"Vite proxy server explained"`

### You Understand It When...
You can explain why refreshing `/patients` keeps you logged in even though React never stores the JWT in `useState` or `localStorage`.

---

## 2. React + TypeScript + Vite (Single-Page App Basics)

### The Mental Model
- **Single-Page App (SPA):** Vite serves one [index.html](../frontend/index.html) shell and mounts the entire React app into `<div id="root">`. Navigating between `/login`, `/patients`, and `/console` swaps components in memory without full browser reloads.
- **Vite:** The dev server (instant Hot Module Replacement when you save a file) and production bundler (`npm run build` outputs static HTML/CSS/JS into `frontend/dist/`).
- **TypeScript as an API Contract:** Interfaces like `AuthenticatedUser` in [types.ts](../frontend/src/features/auth/types.ts) mirror your FastAPI Pydantic schemas in [schemas.py](../backend/app/iam/schemas.py), catching mismatched field names at compile time instead of crashing in the browser.

### What to Read / Watch
- **Official Docs:** [react.dev/learn](https://react.dev/learn) (*Thinking in React*, *State: A Component's Memory*) and [vite.dev/guide](https://vite.dev/guide/)
- **YouTube searches:**
  - `"React mental model components props state"`
  - `"TypeScript for React developers crash course"`
  - `"How Vite works vs Create React App"`

### You Understand It When...
You know the difference between a **build-time** TypeScript check (`tsc -b`), **dev mode** (`npm run dev`), and a **production bundle** (`npm run build`).

---

## 3. Client-Side Routing, Layouts & Route Guards (`React Router`)

### The Mental Model
Instead of repeating the sidebar navigation on every page, React Router lets you **nest routes**:
- A **Route Guard** (`RequireAuth`) wraps private routes: if `/api/v1/auth/me` is loading, it renders a skeleton; if logged out, it redirects to `/login`; if authenticated, it renders `<Outlet />`.
- A **Layout Shell** (`AppShell`) renders the persistent Deep Navy sidebar rail once, and `<Outlet />` swaps only the inner page (`/patients` or `/console`).

### Where It Lives in Zenith
- [frontend/src/App.tsx](../frontend/src/App.tsx) — Route tree (`/login`, protected `/patients`, `/console`)
- [frontend/src/features/auth/RequireAuth.tsx](../frontend/src/features/auth/RequireAuth.tsx) — Session guard + loading skeleton
- [frontend/src/components/layout/AppShell.tsx](../frontend/src/components/layout/AppShell.tsx) — Persistent sidebar rail + `<Outlet />`

### What to Read / Watch
- **Official Docs:** React Router — *Layout Routes*, *Outlet*, and *Protected Routes*
- **YouTube searches:**
  - `"React Router Outlet and nested layouts explained"`
  - `"React Router protected routes authentication"`

### You Understand It When...
You can trace what happens step-by-step when an unauthenticated user types `http://localhost:5173/patients` directly into the address bar.

---

## 4. Server State vs. UI State (`TanStack Query`)

### The Mental Model
This is the most important frontend architecture concept for Day 2+:
- **Local UI State (`useState`):** Lives only in the browser — search bar text, selected filter tab, currently highlighted patient row, password visibility toggle.
- **Server State (`TanStack Query`):** Data owned by your backend — the logged-in user (`/me`), patient charts, uploaded documents, audit events. It is asynchronous, can go stale, and must be cached, refetched, and cleared cleanly.
  - **`useQuery`:** Reads data (`GET /api/v1/auth/me`) and caches it under a `queryKey` (`['auth', 'me']`).
  - **`useMutation`:** Changes data (`POST /demo-login`, `POST /logout`) and updates or invalidates the cache on success.
  - **Cache Clearing on Logout:** In healthcare apps, calling `queryClient.removeQueries(...)` on logout guarantees the next clinician on a shared workstation never sees the previous clinician's cached patient records.

### Where It Lives in Zenith
- [frontend/src/main.tsx](../frontend/src/main.tsx) — `QueryClientProvider`
- [frontend/src/features/auth/useAuth.ts](../frontend/src/features/auth/useAuth.ts) — `useCurrentUser`, `useDemoLogin`, `useLogout`

### What to Read / Watch
- **Official Docs:** [TanStack Query Overview & Quick Start](https://tanstack.com/query/latest/docs/framework/react/overview) (read *"Important Defaults"*, *"Queries"*, and *"Mutations"*)
- **YouTube searches:**
  - `"Why you should use TanStack Query instead of useEffect"`
  - `"TanStack React Query tutorial queries mutations invalidation"`

### You Understand It When...
You know why we don't fetch `/api/v1/auth/me` inside `useEffect` + `useState`, and how you'll fetch `GET /api/v1/patients` in Day 2 using `useQuery`.

---

## 5. UI Permissions vs. Backend Authorization (Defense in Depth)

### The Mental Model
Never confuse **hiding a button** with **security**:
- **Frontend (`hasSmartScope`):** Purely for clean UX — disables `Upload` for read-only roles, hides `Review chart` for nurses, and shows a polite boundary message on `/console` for non-admins. Anyone can still open DevTools and call an API directly.
- **Backend (`Depends(require_scope("..."))`):** The real security wall. Even if someone crafts a raw `curl` request, FastAPI rejects it with `403 Forbidden` unless their signed JWT contains the required SMART v2 scope (`.crus`).

### Where It Lives in Zenith
- [backend/app/iam/security.py](../backend/app/iam/security.py) — `has_smart_scope` & `require_scope`
- [frontend/src/features/auth/types.ts](../frontend/src/features/auth/types.ts) — Frontend `hasSmartScope` mirror

### What to Read / Watch
- **Official Docs:** [SMART App Launch v2 — Scopes & Launch Context](https://hl7.org/fhir/smart-app-launch/scopes-and-launch-context.html)
- **YouTube searches:**
  - `"Authentication vs Authorization RBAC vs Scopes"`
  - `"FastAPI Depends dependency injection explained"`

### You Understand It When...
You can explain why `user/MedicationRequest.crus` satisfies a check for `user/MedicationRequest.c`, while `user/MedicationRequest.rs` returns `403`.

---

## 6. Styling & Design Tokens (`Tailwind CSS v4`)

### The Mental Model
- **Utility-First CSS:** Instead of inventing separate `.patient-card-header` CSS classes for every component, you compose spacing, layout (`grid`, `flex`), typography (`text-sm`, `font-semibold`), and breakpoints (`sm:`, `lg:`, `xl:`) directly on the element.
- **Design Tokens (`@theme`):** In Tailwind v4, declaring `--color-teal`, `--color-coral`, `--color-canvas`, and `--color-rail` inside `@theme` in [index.css](../frontend/src/index.css) makes them the single source of truth for the entire app — changing one hex value updates every screen consistently.

### Where It Lives in Zenith
- [frontend/src/index.css](../frontend/src/index.css) — Self-hosted `Public Sans`, `@theme` tokens, keyframes, reduced-motion guard
- [DESIGN.md](../DESIGN.md) — Normative design system specification

### What to Read / Watch
- **Official Docs:** [tailwindcss.com/docs/theme](https://tailwindcss.com/docs/theme) (Tailwind v4 `@theme` variables)
- **YouTube searches:**
  - `"Tailwind CSS v4 what's new @theme variables"`
  - `"CSS Grid vs Flexbox when to use which"`

### You Understand It When...
You know where to change Zenith's primary brand color globally without hunting through 10 component files.

---

## 7. Automated Quality Gates (Linting, Type Checking & Tests)

### The Mental Model
Before shipping (and in Checkpoint 6's GitHub Actions CI), four fast checks guard your repo:
1. **Linters (`ruff` / `eslint`):** Catch unused imports, bad formatting, and subtle React hook bugs.
2. **Type Checker (`tsc -b`):** Verifies every TypeScript file against strict types before bundling.
3. **Unit Tests (`vitest`):** Tests pure logic in milliseconds (e.g., [types.test.ts](../frontend/src/features/auth/types.test.ts) verifying SMART scope matching).
4. **API Integration Tests (`pytest` + FastAPI `TestClient`):** Simulates real HTTP requests & cookies against your FastAPI app in memory (e.g., [test_auth.py](../backend/tests/test_auth.py)) without needing a running server.

### What to Read / Watch
- **Official Docs:** [FastAPI Testing](https://fastapi.tiangolo.com/tutorial/testing/) and [Vitest Guide](https://vitest.dev/guide/)
- **YouTube searches:**
  - `"FastAPI pytest TestClient tutorial"`
  - `"Frontend testing pyramid unit vs integration tests"`

---

## Recommended Study Order (~2–3 Hours Total)
If you want the highest leverage before starting **Day 2 (Postgres + FHIR Patients + PDF Upload)**:
1. **FastAPI `Depends()` + `HttpOnly` Cookie JWTs** *(30 min)* — unlocks every backend endpoint you'll write.
2. **TanStack Query (`useQuery` & `useMutation`)** *(45 min)* — unlocks replacing the hardcoded patient/audit arrays with live API data.
3. **React Router (`Outlet` + Protected Routes)** *(20 min)* — unlocks adding `/patients/:id` and `/documents/:id/review`.
4. **CORS + Vite Proxy** *(15 min)* — saves hours of debugging local dev network errors.
