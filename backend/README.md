# Zenith Backend

## Run Locally (PowerShell)

```powershell
cd backend
.\.venv\Scripts\Activate.ps1
uvicorn app.main:app --reload
```

- API: `http://127.0.0.1:8000`
- Swagger Docs: `http://127.0.0.1:8000/docs`
- Health Check: `http://127.0.0.1:8000/health`

## Checks & Tests

```powershell
ruff check .
ruff check --fix .
pytest
```

## Database (from project root)

```powershell
docker compose up -d
docker compose ps
docker compose exec db psql -U zenith -d zenith
```
