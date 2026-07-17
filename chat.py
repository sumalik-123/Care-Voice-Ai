"""
AI Chat Services (Voice Assistant backend).
Receives a transcribed voice command or typed message, builds a
context-aware Gemini prompt from the patient's live data, and returns
a spoken-friendly reply. The frontend converts this reply to speech
using the Web Speech API's speech synthesis.
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app import models, schemas
from app.services import gemini_service

router = APIRouter(prefix="/api/chat", tags=["AI Chat / Voice Services"])


@router.post("/", response_model=schemas.ChatResponse)
def chat(payload: schemas.ChatRequest, db: Session = Depends(get_db)):
    patient = db.query(models.Patient).filter(models.Patient.id == payload.patient_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")

    reply, used_fallback = gemini_service.generate_reply(db, patient, payload.message)

    log = models.ActivityLog(
        patient_id=patient.id,
        activity_type="voice",
        description=f"Voice assistant Q&A: \"{payload.message[:80]}\"",
    )
    db.add(log)
    db.commit()

    return schemas.ChatResponse(reply=reply, used_fallback=used_fallback)
