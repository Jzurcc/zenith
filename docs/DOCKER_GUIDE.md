# Docker From Zero to Production — A CS-Grad Guide (Tailored for Zenith)

> **How This Guide Teaches (Authoring Standard):**
> Never drop a command, URL, or keyword without explaining **(1) what it is** (terminal command vs. config string vs. Dockerfile instruction), **(2) where it goes**, and **(3) what every single part of its syntax means** from first principles.

---

## 1. The CS Mental Model (No Magic)

Docker is **not** a miniature Virtual Machine. It is standard **Linux OS primitives** wrapped in a clean CLI:

| Concept | What It Actually Is Under the Hood |
| :--- | :--- |
| **Virtual Machine (VM)** | Runs a **full guest OS + kernel** on a hypervisor. Heavy (GBs of RAM, minutes to boot). |
| **Container** | A normal Linux **process** isolated using **Linux Namespaces** (its own PID tree, network interface, and filesystem) and **cgroups** (CPU/RAM limits). Shares the host Linux kernel. Starts in milliseconds. |
| **Windows Note (WSL 2)** | Because Windows doesn't have a Linux kernel, **Docker Desktop** runs one lightweight Linux VM via **WSL 2** and runs your containers inside it. |
| **Image vs. Container** | **Image** = immutable blueprint (like a compiled class). **Container** = a live running instance of that image (like an instantiated object/process). |
| **Layers & Cache** | Every line in a `Dockerfile` creates a cached read-only filesystem layer. If one layer's inputs change, Docker invalidates that layer **and every layer below it**. |

---

## 2. Step 1: One-Time Setup on Windows

1. Open PowerShell as Administrator and install WSL 2:
   ```powershell
   wsl --install
   ```
   *(Reboot if prompted.)*
2. Install **Docker Desktop for Windows** from [docker.com](https://www.docker.com/products/docker-desktop/) with **"Use WSL 2 instead of Hyper-V"** checked.
3. Open a fresh PowerShell and verify:
   ```powershell
   docker --version
   docker compose version
   docker run --rm hello-world
   ```

---

## 3. Step 2: Core Building Blocks (Explained Piece-by-Piece)

### A. YAML Indentation (Why 2 Spaces & 4 Spaces Matter)
`docker-compose.yml` is written in **YAML**, which uses **spaces (never tabs)** to represent nesting — just like Python blocks or nested JSON `{ ... }`:

```yaml
services:                 # 0 spaces -> root key
  db:                     # 2 spaces -> child of `services`
    image: postgres:16    # 4 spaces -> child of `db`
    ports:                # 4 spaces -> child of `db` (order within `db` doesn't matter)
      - "5432:5432"       # 6 spaces -> list item inside `ports`
```

### B. What Are `services`? (`db` vs. `backend`)
In `docker-compose.yml`, a **service** is one independent running component (container) of your system. Each service key (`db:`, `backend:`, `phoenix:`) defines its image, config, and internal DNS name.

| Difference | `db` (PostgreSQL Service) | `backend` (FastAPI Service) |
| :--- | :--- | :--- |
| **Image Source** | Prebuilt **`image:`** (`pgvector/pgvector:pg16`) — you pull & run it. | **`build: ./backend`** — Docker builds *your* code from `./backend/Dockerfile`. |
| **State** | **Stateful** — owns permanent data, so it **requires a named volume**. | **Stateless** — processes HTTP requests; safe to delete & rebuild anytime. |
| **Boot Order** | Starts first with a **`healthcheck`** (`pg_isready`). | Waits via **`depends_on`** (`condition: service_healthy`). |

### C. Publishing Ports (`ports:`)
By default, a container sits inside its own isolated virtual network. Even if Postgres listens on port `5432` inside the container, hitting `localhost:5432` on Windows returns **`Connection refused`**.

**Publishing a port** sets up **port forwarding (NAT)** from your host machine into the container. It goes **inside a specific service** (4 spaces):
```yaml
ports:
  - "<HOST_PORT>:<CONTAINER_PORT>"
```
* `"5432:5432"` -> Windows `localhost:5432` forwards to container port `5432`.
* `"5433:5432"` -> Container still uses `5432`, but Windows connects on `localhost:5433` (handy if `5432` is already taken).
* **Trap:** `EXPOSE 8000` in a `Dockerfile` is documentation only — it does **not** publish a port.

### D. Volumes (Universal Docker & Cloud Concept)
A container's own filesystem is **ephemeral** — deleting the container wipes everything inside it. A **Volume** is persistent storage attached to a container (a universal concept across Docker CLI, Compose, Kubernetes, AWS, and Fly.io).

In `docker-compose.yml`, both types use `<SOURCE>:<PATH_INSIDE_CONTAINER>` under a service's `volumes:` key:
1. **Named Volume** (left side is a plain name, no slash): Docker manages where it lives on disk. Used for databases. **Must** also be declared under a top-level `volumes:` key at the bottom of the file:
   ```yaml
   volumes:
     pg_data:   # Empty colon = YAML key with default/null config (nothing else needed!)
   ```
2. **Bind Mount** (left side starts with `./` or `/`): Maps a real folder on your computer into the container for live-reload during dev. Does **not** need a top-level `volumes:` declaration.

### E. Virtual Networks, Built-In DNS & `DATABASE_URL` Anatomy
When you run `docker compose up`, Docker creates a **private virtual network** (like a tiny invisible router just for your project) and assigns each container a private IP (e.g., `db` = `172.18.0.2`, `backend` = `172.18.0.3`). Its **built-in DNS** (a phonebook mapping names -> IPs) automatically registers every service name (`db` -> `172.18.0.2`).

* **`localhost` (`127.0.0.1`) always means "myself — this exact machine."**
  * If FastAPI runs directly on **Windows**, connect to **`localhost:5432`** (forwarded via `ports:`).
  * If FastAPI runs **inside a Docker container**, `localhost` means the FastAPI container itself — so connect to **`db:5432`** (the Compose service name).

**What Is `postgresql+asyncpg://zenith:zenith_dev@db:5432/zenith`?**
This is **NOT a terminal command** — it is a **Database Connection URL string** that goes inside your `backend/.env` file (`DATABASE_URL=...`) so SQLAlchemy knows how to connect Python to Postgres:

```text
postgresql+asyncpg://zenith:zenith_dev@db:5432/zenith
│          │         │      │          │  │    └── Database name (POSTGRES_DB)
│          │         │      │          │  └─────── Port Postgres listens on
│          │         │      │          └────────── Hostname (`db` inside Docker, `localhost` on Windows)
│          │         │      └───────────────────── Password (POSTGRES_PASSWORD)
│          │         └──────────────────────────── Username (POSTGRES_USER)
│          └────────────────────────────────────── Python async driver library used by SQLAlchemy
└───────────────────────────────────────────────── Database dialect (PostgreSQL)
```

---

## 4. Step 3: Writing Clean `Dockerfile`s

### `Dockerfile` vs. `docker-compose.yml` (Where Each Lives)
* **`Dockerfile`** (no file extension) lives **inside each app folder** (e.g., `backend/Dockerfile`, `frontend/Dockerfile`) and defines how to **build ONE image**.
* **`docker-compose.yml`** lives at the **project root** (`Zenith/docker-compose.yml`) and defines how to **run MULTIPLE containers together** (pointing to a `Dockerfile` via `build: ./backend`).

### Every `Dockerfile` Keyword You Need to Know
| Keyword | What It Does | When It Runs |
| :--- | :--- | :--- |
| `FROM <image>` | Base image to start from (e.g., `python:3.12-slim`, `node:22-alpine`). Every `Dockerfile` starts with this. | Build time |
| `WORKDIR <path>` | Sets the working directory inside the container (creates it if missing). All following `COPY`/`RUN`/`CMD` run from here. | Build & Run |
| `ENV KEY=val` | Sets environment variables baked into the image (for config like `PYTHONUNBUFFERED=1`, **never** secrets!). | Build & Run |
| `COPY <src> <dest>` | Copies files from your host build folder (`<src>`) into the image (`<dest>`). | Build time |
| `RUN <cmd>` | Executes a shell command *while building the image* (e.g., `pip install`, `npm run build`, `useradd`). Result is saved as a layer. | Build time |
| `USER <name>` | Switches from `root` to a non-privileged user for security. | Build & Run |
| `EXPOSE <port>` | Metadata documenting which port the app listens on (does **not** publish to host — `ports:` in Compose does). | Metadata only |
| `CMD ["exe", "arg"]` | Default command executed **when the container starts** (only the last `CMD` runs; can be overridden by `docker run`). | Run time |
| `ENTRYPOINT ["exe"]` | Fixed executable that always runs on start; if both exist, `CMD` becomes default arguments passed to `ENTRYPOINT`. | Run time |
| `ARG KEY=val` | Build-time variable **only** (gone once the image is built; e.g., `ARG PYTHON_VERSION=3.12`). | Build time |
| `AS <name>` | Names a build stage (`FROM node:22-alpine AS builder`) so a later stage can `COPY --from=builder ...`. | Build time |

### 5 Dockerfile Syntax Rules Every SWE Should Know
1. **Exec Form (`["uvicorn", ...]`) vs. Shell Form (`uvicorn ...`):**
   * Always use JSON-array **exec form** (`CMD ["uvicorn", "app.main:app", ...]`) with double quotes.
   * *Why:* Exec form runs your app directly as **PID 1**, so it receives `SIGTERM` and shuts down cleanly on `docker stop`. Shell form wraps it in `/bin/sh -c`, which swallows `SIGTERM` and forces Docker to wait 10 seconds before killing it (`SIGKILL`).
2. **`ARG` vs. `ENV`:**
   * `ARG` exists only during `docker build` (cannot be read by your Python app at runtime).
   * `ENV` is baked into the image and readable via `os.environ` at runtime (use for non-secret flags like `PYTHONUNBUFFERED=1`, **never** passwords/API keys).
3. **Line Continuations (`\`) & Chaining `RUN` With `&&`:**
   * Backslash `\` splits one long instruction across multiple lines for readability.
   * Chain OS installs + cleanup into **one `RUN`** (`RUN apt-get update && apt-get install -y curl && rm -rf /var/lib/apt/lists/*`). If you put `rm -rf` in a *separate* `RUN`, the files still live in the previous read-only layer and bloat your image.
4. **Always Prefer `COPY` Over `ADD`:**
   * `COPY` only copies files. `ADD` has hidden magic (auto-extracts `.tar` files and downloads URLs), so official best practice is to always use `COPY`.
5. **Building & Running a `Dockerfile` Directly (Without Compose):**
   ```powershell
   # -t names/tags the image; ./backend is the build context folder
   docker build -t zenith-backend ./backend

   # Run it directly: publish port 8000, inject .env, remove container on exit (--rm)
   docker run --rm -p 8000:8000 --env-file ./backend/.env zenith-backend
   ```

First, create a **`.dockerignore`** file (same idea as `.gitignore`) so Docker never copies local junk into the build:
```text
.git
.venv
__pycache__
node_modules
.env
```

### Understanding `COPY` & Layer Ordering
`COPY` syntax is always:
```dockerfile
COPY <source_on_your_host> <destination_inside_container>
```
* In `COPY . .`: the **first `.`** is your host build folder (e.g., `./backend`, minus `.dockerignore`), and the **second `.`** is the container's current `WORKDIR` (e.g., `/app`).
* **Why `requirements.txt` MUST come before `COPY . .`:** If you `COPY . .` first, editing `main.py` invalidates the cache and forces `pip install` to re-download every package (~60s). Copying `requirements.txt` first lets Docker cache `pip install` (`0s`) whenever only Python source files change!

### Example A: Python / FastAPI `Dockerfile`
```dockerfile
FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

WORKDIR /app

# 1. Dependency layer (cached unless requirements.txt changes)
COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

# 2. Source code layer (rebuilds in < 1s when you edit Python files)
COPY . .

# 3. Drop root privileges for security
RUN useradd --create-home appuser
USER appuser

EXPOSE 8000
# 0.0.0.0 listens on all container interfaces (127.0.0.1 would be unreachable!)
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

### Example B: Multi-Stage `Dockerfile` for React (800MB -> ~30MB)
```dockerfile
# Stage 1: Build static bundle with Node
FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Stage 2: Copy ONLY compiled /dist into tiny Nginx image
FROM nginx:1.27-alpine
COPY --from=builder /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

---

## 5. Step 4: Orchestrating Zenith With `docker-compose.yml`

```yaml
services:
  db:
    image: pgvector/pgvector:pg16
    container_name: zenith-db
    restart: unless-stopped
    environment:
      POSTGRES_USER: zenith
      POSTGRES_PASSWORD: zenith_dev_password
      POSTGRES_DB: zenith
    ports:
      - "5432:5432"
    volumes:
      - pg_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U zenith -d zenith"]
      interval: 5s
      timeout: 5s
      retries: 5

  phoenix:
    image: arizephoenix/phoenix:latest
    container_name: zenith-phoenix
    restart: unless-stopped
    ports:
      - "6006:6006"   # Phoenix UI (http://localhost:6006)
      - "4317:4317"   # OpenTelemetry gRPC receiver

  # Optional: Uncomment when containerizing FastAPI too
  # backend:
  #   build: ./backend
  #   ports:
  #     - "8000:8000"
  #   env_file:
  #     - ./backend/.env
  #   volumes:
  #     - ./backend:/app
  #   depends_on:
  #     db:
  #       condition: service_healthy

volumes:
  pg_data:
```

> **Why `healthcheck` + `condition: service_healthy`?** Without it, `depends_on` only waits for the Postgres *container* to start — not for Postgres to finish booting and accepting connections — causing FastAPI to crash on startup.

---

## 6. Step 5: The 12 Daily Commands Cheat Sheet

| Command | What It Does |
| :--- | :--- |
| `docker compose up -d` | Start all services in the background (detached). |
| `docker compose up -d --build` | Rebuild images after changing a `Dockerfile` or dependencies. |
| `docker compose ps` | List running services, ports, and health status. |
| `docker compose logs -f db` | Stream live logs for the `db` service (`Ctrl+C` to exit). |
| `docker compose exec db psql -U zenith -d zenith` | Open an interactive `psql` SQL shell inside the Postgres container. |
| `docker compose exec backend bash` | Drop into a shell inside a running container to inspect files/env. |
| `docker compose stop` | Pause containers without deleting them or their data. |
| `docker compose down` | Stop & remove containers and network (keeps named `pg_data` volume!). |
| `docker compose down -v` | **Nuclear reset:** removes containers **AND deletes `pg_data` volume** (fresh empty DB). |
| `docker images` | List downloaded/built images and their disk sizes. |
| `docker stats` | Live CPU & RAM usage per container (like `htop`). |
| `docker system prune -f` | Reclaim disk space by deleting stopped containers & dangling layers. |

---

## 7. Advanced Topics & Curated Links (Read When Ready)

* **Official Foundations:**
  * [Docker Official Getting Started Guide](https://docs.docker.com/get-started/)
  * [Dockerfile Best Practices (Official)](https://docs.docker.com/build/building/best-practices/)
  * [Docker Compose Specification](https://docs.docker.com/compose/compose-file/)
* **Intermediate / Production Optimization:**
  * [Multi-Stage Builds](https://docs.docker.com/build/building/multi-stage/)
  * [BuildKit Cache Mounts (`--mount=type=cache`)](https://docs.docker.com/build/cache/optimize/)
  * [Docker Networking Deep Dive](https://docs.docker.com/network/)
* **Security & Under-the-Hood:**
  * [Google Distroless Container Images](https://github.com/GoogleContainerTools/distroless)
  * [OWASP Docker Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Docker_Security_Cheat_Sheet.html)
  * [Containers from Scratch (Liz Rice — CS Talk)](https://www.youtube.com/watch?v=8fi7uSYlOdc) — builds a container in ~80 lines of Go using raw Linux namespaces & cgroups.
