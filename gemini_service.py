"""
Gemini AI service.

Builds a context-aware, compassionate prompt using the patient's live
medication and appointment data, sends it to the Gemini API
(gemini-1.5-flash), and returns a warm, senior-friendly reply.

If the API key is missing or the call fails, a rule-based fallback
response is returned so the app keeps working offline / without quota.
"""
from typing import List

import google.generativeai as genai
from sqlalchemy.orm import Session

from app.config import settings
from app import models

_configured = False


def _ensure_configured():
    global _configured
    if not _configured and settings.GEMINI_API_KEY:
        genai.configure(api_key=settings.GEMINI_API_KEY)
        _configured = True


def _build_context(db: Session, patient: models.Patient) -> str:
    """Assemble a compact context block describing the patient's live health data."""
    pending_meds = [m for m in patient.medicines if not m.taken_today]
    taken_meds = [m for m in patient.medicines if m.taken_today]
    upcoming_appts = patient.appointments[:3]

    med_lines: List[str] = []
    for m in pending_meds:
        med_lines.append(f"- {m.name} ({m.dosage}) at {m.scheduled_time}: NOT yet taken. {m.instructions}")
    for m in taken_meds:
        med_lines.append(f"- {m.name} ({m.dosage}) at {m.scheduled_time}: already taken today.")

    appt_lines: List[str] = []
    for a in upcoming_appts:
        appt_lines.append(
            f"- Dr. {a.doctor_name} ({a.specialty}) on {a.appointment_date} at {a.appointment_time}, {a.location}"
        )

    caregiver_names = ", ".join(c.name for c in patient.caregivers) or "not listed"

    context = f"""
Patient name: {patient.name}
Patient age: {patient.age}
Health notes: {patient.condition_notes or 'none on file'}

Today's medications:
{chr(10).join(med_lines) if med_lines else 'No medications scheduled today.'}

Upcoming appointments:
{chr(10).join(appt_lines) if appt_lines else 'No upcoming appointments scheduled.'}

Caregiver(s): {caregiver_names}
""".strip()
    return context


SYSTEM_INSTRUCTIONS = """You are the voice of CareVoice AI, a warm and patient companion for elderly users.
Rules you must always follow:
1. Speak in short, simple sentences. Avoid medical jargon.
2. Be warm, calm, respectful, and never condescending.
3. Use the patient's live medication and appointment data given to you to personalize your answer.
4. Never invent a medicine, dosage, or appointment that isn't in the provided data.
5. If asked about a medical emergency or symptoms that sound serious, gently encourage the patient to
   press the SOS button or contact their caregiver/doctor, without causing panic.
6. Keep replies under 80 words so they read naturally aloud through text-to-speech.
"""


def _fallback_reply(patient: models.Patient, message: str) -> str:
    """Simple rule-based fallback used when the Gemini API is unavailable."""
    lowered = message.lower()
    pending = [m for m in patient.medicines if not m.taken_today]

    if "medic" in lowered or "medicine" in lowered or "pill" in lowered:
        if pending:
            names = ", ".join(m.name for m in pending)
            return f"Hello {patient.name}, you still need to take: {names}. Please take them with some water."
        return f"Great news {patient.name}, you've taken all of today's medicines. Well done!"

    if "appointment" in lowered or "doctor" in lowered:
        if patient.appointments:
            a = patient.appointments[0]
            return f"Your next visit is with Dr. {a.doctor_name} on {a.appointment_date} at {a.appointment_time}."
        return "You have no upcoming appointments scheduled right now."

    return (f"Hello {patient.name}, I'm here with you. "
            "I couldn't reach the AI service just now, but I can still help with your "
            "medicines and appointments. What would you like to know?")


def generate_reply(db: Session, patient: models.Patient, message: str) -> tuple[str, bool]:
    """
    Returns (reply_text, used_fallback).
    """
    if not settings.GEMINI_API_KEY:
        return _fallback_reply(patient, message), True

    try:
        _ensure_configured()
        context = _build_context(db, patient)
        model = genai.GenerativeModel(
            model_name=settings.GEMINI_MODEL,
            system_instruction=SYSTEM_INSTRUCTIONS,
        )
        prompt = f"Patient context:\n{context}\n\nPatient just said: \"{message}\"\n\nRespond warmly and helpfully."
        response = model.generate_content(prompt)
        text = (response.text or "").strip()
        if not text:
            return _fallback_reply(patient, message), True
        return text, False
    except Exception:
        return _fallback_reply(patient, message), True
