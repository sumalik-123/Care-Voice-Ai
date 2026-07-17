"""
CareVoice AI - FastAPI backend entrypoint.

Run directly with:
    uvicorn app.main:app --reload --port 8000
"""
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.database import Base, engine
from app.config import settings
from app.routers import patients, medicines, appointments, emergency, chat, caregiver

# Create all tables on startup if they don't already exist.
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="CareVoice AI API",
    description="Voice-first care companion platform for senior citizens.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(Exception)
async def unhandled_exception_handler(request: Request, exc: Exception):
    """Ensures every error response is consistent JSON, per the project's API contract."""
    return JSONResponse(
        status_code=500,
        content={"error": True, "message": "An unexpected error occurred.", "detail": str(exc)},
    )


app.include_router(patients.router)
app.include_router(medicines.router)
app.include_router(appointments.router)
app.include_router(emergency.router)
app.include_router(chat.router)
app.include_router(caregiver.router)


@app.get("/", tags=["Health"])
def root():
    return {"status": "ok", "service": "CareVoice AI backend"}


@app.get("/api/health", tags=["Health"])
def health():
    return {"status": "healthy"}
