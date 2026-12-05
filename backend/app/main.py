from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.iam.router import router as iam_router

app = FastAPI(title="Zenith Clinical AI Engine")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(iam_router)


@app.get("/health")
async def health_check() -> dict[str, str]:
    return {"status": "ok"}
