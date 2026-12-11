# Devlog 1: Starting Over on Zenith (No More Figma PNGs)

Welcome to Zenith, and today I will start writing devlogs to better remember the actions of my past self. I don't expect these devlogs to be very long or detailed; I'm mostly writing this for my future self (and to better prepare myself for future interviews :D). 

Before I show you how I rebuilt the foundations of Zenith, allow me to introduce it first! Zenith is (or was) a mini-EHR AI-powered platform that won 2nd Place and Most Promising Prototype at the 2025 AI.Deas Hackathon held by DICT-CAR. After the hackathon and being out of ideas, our group continued developing it as the project for our Mobile Development course.

Zenith's "grand" ambition is to eliminate lengthy hospital procedures involving paperwork, digitalize paper-based records, and provide a privacy-first analytics dashboard and AI assistant to healthcare providers. It has the features of a typical electronic health record (EHR) system, plus the convenience of QR scanning for easy patient identification and record retrieval (and possibly pharmaceutical integration), and an AI-powered OCR scanner for document digitalization. Pretty big task for college students, huh?

![Zenith at the 2025 AI.Deas Hackathon](assets/devlog1/aideas.jpg)

Obviously now as a graduate student and with more grasp on reality, I'm rebuilding this not because I want to shake the entire EHR industry that's worth millions of dollars in R&D for efficient medical systems, but simply because the prototype was a mess. It was an Android app, yes, but needless to say... a lot of the UI elements were straight up just copy-pasted as images from our Figma prototype lol. Though it did have a functioning AI chatbot and scanning system, which were the most important features anyway. Aside from that, I'm also doing this as a chance to get better at software engineering and improve my end-to-end development (without AI reliance) as part of my upskilling journey. I already have experience with Docker, React (and Vite), RAG systems (as part of our Thesis project), and APIs and even OAuth2 through GCP Firebase. However, I don't yet have experience with full projects involving SQL (PostgreSQL, SQLAlchemy, & Alembic), nor with FastAPI, proper CI/CD pipelines, and other backend libraries that will be used here. So this entire backend architecture is new to me even though I'm already familiar with monolithic and microservices architecture through Docker. But anyway, enough of the yap, let's dive into what I did on my Day 1 of progress in this project.

For Day 1, the goal was just to get a solid, real foundation running before touching any RAG features. First thing I spun up was Docker Compose with PostgreSQL 16 (`pgvector` already baked in) and Arize Phoenix for LLM tracing later. I ran into a typical human error bug early on where a typo in the service name (`arizepheonix` instead of `arizephoenix`, pretty hard to spot right?) left an orphaned container hanging around and caused a name conflict, which I cleaned up with `docker compose down --remove-orphans`. I also moved the Postgres password out of `docker-compose.yml` into a root `.env` file so I'm not hardcoding credentials in git. Standard stuff.

For the database side, I decided to keep everything inside one Postgres instance instead of juggling a separate vector database. That means all ten tables live together: users, patients (with raw FHIR JSON stored in `JSONB`), allergies, medications, conditions, uploaded documents, search chunks (with `vector(768)` embeddings + a generated `tsvector` column for hybrid search), chat history, and audit logs. Setting up async Alembic was pretty eye-opening once it clicked (it's basically Git for your database tables). One thing that tripped me up though was that `alembic revision --autogenerate` found all ten tables fine, but forgot to add `import pgvector` and `CREATE EXTENSION IF NOT EXISTS vector` to the generated file, so I had to drop those two lines in manually before `alembic upgrade head` worked cleanly.

On the backend auth side, I used FastAPI with JWTs stored inside `HttpOnly`, `SameSite=Lax` cookies rather than `localStorage` (so JavaScript can't steal the session token), plus Argon2 password hashing via `pwdlib` and a repeatable seed script for three demo clinician accounts (`PHYSICIAN`, `NURSE`, `ADMIN`). FastAPI's `Depends()` clicked nicely here for checking SMART on FHIR v2 scopes on the server, and on the frontend I wired TanStack Query so logging out wipes all cached data (kind of important if two nurses share a workstation).

Speaking of which, the frontend took a couple of redesigns because my first pass looked way too stiff and noisy. Coming from the almost "futuristic" yellow and orange branding of the old Zenith (which transitioned to teal and orange shortly after), I ended up designing a custom borderless Zenith logo (a medical cross with a mountain peak cut out of it) to make it actually look more like healthcare, and switching to a Deep Navy sidebar + Warm Alabaster workspace, and replacing chunky text status pills with compact Phosphor icons and hover tooltips so staff can scan the patient list quickly without too much words. 

Old Zenith:
![Zenith Old Logo Branding](assets/devlog1/old_logo.jpg)

![Zenith Old Main Page Branding](assets/devlog1/old_main.jpg)


New Zenith:
![Zenith New Logo Branding](assets/devlog1/logo.png)

![Zenith New Login Page](assets/devlog1/login.png)

![Zenith New Main Page](assets/devlog1/main.png)

While tweaking the CSS, Tailwind v4 caught me off guard twice: `text-[var(--text-2xl)]` was being treated as a color instead of a font size (so every heading silently shrank to 16px until I used `text-2xl`), and `-translate-x-1/2` now compiles to the standalone CSS `translate` property, which collided with my keyframe `transform` and pushed the login mountain image way off to the left.

```css
@keyframes zenith-peak-settle {
  from { opacity: 0; transform: translateY(18px) scale(1.02); }
  to   { opacity: 0.3; transform: translateY(0) scale(1); }
}
```

Lastly, I set up a proper CI pipeline with `.github/workflows/ci.yml` running `ruff` + `pytest` for the backend and `eslint` + `tsc` + `vite build` + `vitest` for the frontend, and locked `main` behind a GitHub branch ruleset so nothing can merge unless both jobs pass.

Behind the scenes, a huge chunk of Day 1 was actually just hours of watching YouTube and grilling AI on concepts until they clicked: FastAPI, Pydantic, CI/CD, a ton of PostgreSQL/SQL fundamentals, and system design. I kept the AI away from direct coding as much as possible, except for the React frontend where I mostly directed and kept pushing back on its UI until it stopped looking stiff (all the real backend integrations coming up will still be written by me).

That's all for today. I'm excited to share more of my progress, I had fun writing this devlog but I'm still not sure on this format yet, so let's see how it will evolve over time. Either way, thank you for reading this far and I hope you'll look forward to my future devlogs. Cheers!