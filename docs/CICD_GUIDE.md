# CI/CD Guide: How Real Software Ships Safely

A plain-English guide to **CI/CD (Continuous Integration & Continuous Delivery/Deployment)** — combining the lessons from *CI/CD Made Simple* (GitHub Actions + Render) and *CI/CD Explained* (team & production pipelines), plus the real-world engineering details you need for **Zenith's Checkpoint 6** and future jobs.

---

## 1. The Problem CI/CD Solves

Imagine a team building an app **without** CI/CD:
1. Three developers work on their own laptops for a week, then try to merge huge changes into `main` on Friday.
2. Merge conflicts explode. Nobody knows whose change broke what.
3. They do a "code freeze" (nobody can merge new work), manually click around the app to test it, manually build Docker images, SSH into a server, restart containers, and pray nothing crashes over the weekend.

**The bottleneck is humans doing repetitive steps under pressure.** Humans forget steps, skip tests when tired, and have different things installed on their laptops ("it works on my machine!").

**Why it matters even more with AI coding:** When you build features fast with AI agents, you might not read every single line by hand. A CI/CD pipeline acts as an **automatic safety net** that catches broken types, failing tests, and broken builds *before* bad code ever reaches `main` or live users.

---

## 2. CI vs. Continuous Delivery vs. Continuous Deployment

People lump these together as "CI/CD", but they are three simple steps in a chain:

| Term | Plain-English Meaning | Human Click Required? |
|---|---|---|
| **CI** *(Continuous Integration)* | Every time you push small changes on a branch or open a Pull Request, a robot automatically checks your code (lint, types, tests, build). | No — runs automatically on every push/PR |
| **CD #1** *(Continuous Delivery)* | Once `main` is green, the robot packages your app and deploys it to a **staging/test server** so it's *always ready* to go live. A human clicks one button to release to real users. | **Yes** — 1-click human approval for Production |
| **CD #2** *(Continuous Deployment)* | Same as above, except once every automated check passes, it goes straight to **Production** automatically with zero human clicks. | **No** — 100% automatic |

```mermaid
flowchart LR
    A["Push to feature branch"] --> B["CI: Lint, Types, Tests, Build"]
    B -->|"Green PR merged to main"| C["Package App / Docker Image"]
    C --> D["Deploy to Staging + E2E Tests"]
    D -->|"Continuous Delivery (1-click)"| E["Production"]
    D -->|"Continuous Deployment (Auto)"| E
```

---

## 3. How CI Actually Works Under the Hood (GitHub Actions)

CI isn't magic and isn't tied to GitHub (companies also use GitLab CI, Jenkins, or CircleCI). In Zenith we use **GitHub Actions** because your code already lives on GitHub.

### What is a "Runner"?
When you push code, GitHub spins up a **brand-new, empty Ubuntu computer in the cloud** (called a **runner**).
- Your workflow file (`.github/workflows/ci.yml`) tells that temporary computer what to do step-by-step.
- When the checks finish, GitHub **destroys the computer**.
- **Why this is huge:** It proves your app works on a clean machine — not just because of some random file or package sitting on your laptop.

### The 5 Building Blocks of a `ci.yml` File
You don't need to memorize YAML — just recognize these 5 keywords:

| Keyword | Plain-English Job | Example |
|---|---|---|
| `on:` | **When** to run the pipeline | Every `push` or `pull_request` to `main` |
| `permissions:` | **Least privilege** — what the robot is allowed to touch | `contents: read` (only read code, can't edit repo) |
| `jobs:` | Independent tasks (can run **in parallel**!) | `backend` job and `frontend` job side-by-side |
| `runs-on:` | Which cloud computer to rent | `ubuntu-latest` |
| `steps:` | Commands run in order inside a job (`uses:` = prebuilt tool, `run:` = terminal command) | `uses: actions/checkout@v4`, `run: pytest` |

### What Is `defaults:` in `ci.yml`?
Instead of typing `cd backend` on every single `run:` step, `defaults:` sets a shared default for all `run:` commands in that job (or across the whole file).

It only has **two options** under `defaults.run`:
- **`working-directory:`** — which folder every `run:` command starts inside (e.g., `backend` or `frontend`).
- **`shell:`** — which terminal runs your commands (`bash`, `pwsh`, `sh`, `python`). On `ubuntu-latest`, it already defaults to `bash`.

```yaml
# Without defaults (repetitive):
steps:
  - run: cd backend && pip install -r requirements.txt
  - run: cd backend && ruff check .
  - run: cd backend && pytest

# With defaults (clean):
defaults:
  run:
    working-directory: backend
    shell: bash # optional on ubuntu-latest
steps:
  - run: pip install -r requirements.txt
  - run: ruff check .
  - run: pytest
```

> **One common gotcha:** `defaults.run.working-directory` applies **only** to `run:` commands — **not** to `uses:` actions. That's why `cache-dependency-path: backend/requirements.txt` inside `uses: actions/setup-python@v5` still starts from the repo root.

### Other Everyday `ci.yml` Syntax Worth Recognizing
You don't need to memorize these — just know what they mean when you see them:

| Syntax | Plain-English Meaning | Tiny Example |
|---|---|---|
| `with:` | Passes settings into a `uses:` action | `with: { python-version: "3.12" }` |
| `env:` | Sets environment variables for the workflow, a job, or one step | `env: { JWT_SECRET: "test-secret" }` |
| `${{ ... }}` | Plugs in a secret, variable, or value dynamically | `${{ secrets.DATABASE_URL }}` |
| `needs:` | Makes one job wait for other jobs to pass first (jobs run in parallel by default) | `needs: [backend, frontend]` |
| `if:` | Runs a job or step only when a condition is true | `if: failure()` (e.g., save error logs only if tests fail) |
| `concurrency:` | Cancels an older in-progress run on the same PR when you push a newer commit | `cancel-in-progress: true` |
| `services:` | Starts a temporary Docker container (like Postgres) alongside your job for tests | `services: { postgres: { image: pgvector/pgvector:pg16 } }` |
| `strategy.matrix:` | Runs the same job automatically across multiple versions | `python-version: ["3.11", "3.12"]` |
| `paths:` *(under `on:`)* | Runs CI only when certain folders change (e.g., skip CI if you only edited `README.md`) | `paths-ignore: ["docs/**", "*.md"]` |

### Why `npm ci` Instead of `npm install` in CI?
- `npm install` can quietly update package versions and rewrite `package-lock.json`.
- `npm ci` ("clean install") installs the **exact** frozen versions from `package-lock.json` and fails if the lockfile is out of sync. Always use `npm ci` in CI and cloud deploys.

### What If Your Tests Need Postgres?
On a clean cloud runner, there is no database installed. GitHub Actions lets you add a `services:` block to spin up a temporary Postgres (`pgvector`) Docker container **just for that test run**, run your Alembic migrations and `pytest` against it, and throw it away when done.

---

## 4. The Two-Layer Guardrail System

Writing a CI file alone isn't enough — by default, GitHub still lets you click **"Merge"** even when tests show a red `X`! Real teams lock **two doors**:

1. **Door 1 — GitHub Branch Ruleset (`Protect main`):**
   - Go to **Repo -> Settings -> Rules -> Rulesets -> New branch ruleset** targeting `main`.
   - Turn on **Require a pull request before merging** and **Require status checks to pass** (add your job names, e.g. `backend` and `frontend`).
   - Now nobody (not even you by accident!) can merge broken code into `main`.
2. **Door 2 — Hosting Deploy Gate (Render / Vercel / Railway / Fly.io):**
   - Set Auto-Deploy to **"After CI checks pass"** (not "On commit").
   - Even if someone temporarily bypasses a branch rule, your host refuses to deploy a broken commit.

> **Pro tip from the video:** Always **test your guardrails on purpose once**. Open a test PR with a broken test, confirm GitHub shows a red `X` and blocks the Merge button, then fix it and watch it turn green.

---

## 5. Preview Deployments & Multi-Environment Pipelines

Real teams rarely push straight from a laptop to live users. They use **environments**:

1. **Preview Environment (Per Pull Request):**
   - Tools like Render, Vercel, or Netlify automatically spin up a temporary live URL for every open PR (e.g., `zenith-pr-14.onrender.com`).
   - You can click around and share the link with teammates while real Production stays untouched. Closing or merging the PR automatically deletes the preview.
2. **Staging Environment (Pre-Production):**
   - A permanent clone of Production connected to a staging database.
   - After merging to `main`, slower checks run here: **end-to-end (E2E) browser tests** (Playwright clicking login -> patients -> logout), **health checks** (`GET /health` returning `200`), and **security scans**.
3. **Production Environment:**
   - The real live app serving real users.

---

## 6. Safe Production Rollouts (When the 1% Bug Slips Through)

Even with great tests, there is always a small chance a real-world edge case slips into Production. Senior teams don't panic — they use **rollback-friendly deployment strategies**:

### Canary Deployment (Gradual Rollout)
Send **5%** of live traffic to the new version while **95%** stays on the old version. Watch error rates and latency for 30–60 minutes:
- Errors spike? Immediately route 100% back to the old version — 95% of users never noticed.
- Everything looks healthy? Ramp `5% -> 25% -> 50% -> 100%`.

### Blue-Green Deployment (Instant Flip)
Keep **two identical copies** of Production:
- **Blue** = current live version serving 100% of users.
- **Green** = new version deployed and warmed up right next to it.
- Flip the traffic router from Blue -> Green in one second. If anything breaks, flip right back to Blue in one second.

### Two Extra Real-World Rules (Not in Most Beginner Videos)
1. **Feature Flags:** Separate *deploying code* from *turning a feature on*. You can ship unfinished code to Production behind `if feature_enabled:` so deploys stay small and safe, then flip the feature on for beta users first.
2. **Database Migrations Must Be Backward-Compatible ("Expand & Contract"):**
   - Never rename or delete a Postgres column in the same deploy that changes the Python code — during a rolling deploy, old containers are still running for a few seconds and will crash if a column suddenly vanishes.
   - Instead: **Deploy 1** adds the new column -> **Deploy 2** switches code to use it -> **Deploy 3** drops the old column later.

---

## 7. Real-World CI Best Practices (Speed & Security)

- **Keep CI fast (under 3–5 minutes):** Cache `pip` and `npm` dependencies (`cache: 'npm'`, `cache: 'pip'`) so the runner doesn't re-download the internet on every commit.
- **Always set `timeout-minutes: 10`:** If a test hangs forever, GitHub kills it automatically instead of burning hours of your monthly minutes.
- **Never commit `.env` or API keys:** Store real secrets (`DATABASE_URL`, `JWT_SECRET`, LLM keys) in **GitHub Repo -> Settings -> Secrets and variables -> Actions** and reference them as `${{ secrets.MY_KEY }}`.
- **Use a single local "verify" command:** Mirror what CI runs locally so you catch errors before pushing.

---

## 8. How This Maps Directly to Zenith (Checkpoint 6)

In Zenith, we have **two stacks** (`backend/` in Python and `frontend/` in TypeScript/React), so our `.github/workflows/ci.yml` should run **two parallel jobs**:

| Job | Runs In | Checks Executed | What It Catches |
|---|---|---|---|
| `backend` | `backend/` | `ruff check .` + `pytest` | Python syntax/import issues, broken auth cookies, broken SMART scope guards |
| `frontend` | `frontend/` | `npm ci` + `npm run lint` + `npm run build` + `npm test` | ESLint bugs, TypeScript mismatches (`tsc -b`), broken Vite bundle, failing Vitest unit tests |

### Reference Blueprint for Zenith's `.github/workflows/ci.yml`
```yaml
name: CI

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

permissions:
  contents: read

jobs:
  backend:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    defaults:
      run:
        working-directory: backend
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: "3.12"
          cache: "pip"
          cache-dependency-path: backend/requirements.txt
      - run: pip install -r requirements.txt
      - run: ruff check .
      - run: pytest

  frontend:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    defaults:
      run:
        working-directory: frontend
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: "22"
          cache: "npm"
          cache-dependency-path: frontend/package-lock.json
      - run: npm ci
      - run: npm run lint
      - run: npm run build
      - run: npm test
```

*(Note: Once you add Postgres models in Checkpoint 3, we'll add a temporary `services: postgres` container to the `backend` job so `pytest` tests real database queries in CI too.)*
