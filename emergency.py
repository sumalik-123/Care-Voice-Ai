"""
Emergency SOS System routes.
"""
from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app import models, schemas

router = APIRouter(prefix="/api/emergency", tags=["Emergency SOS"])


@router.post("/trigger", response_model=schemas.EmergencyOut, status_code=201)
def trigger_sos(payload: schemas.EmergencyCreate, db: Session = Depends(get_db)):
    patient = db.query(models.Patient).filter(models.Patient.id == payload.patient_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")

    alert = models.EmergencyAlert(patient_id=payload.patient_id, message=payload.message)
    db.add(alert)

    log = models.ActivityLog(
        patient_id=payload.patient_id,
        activity_type="emergency",
        description="Emergency SOS button activated",
    )
    db.add(log)
    db.commit()
    db.refresh(alert)

    # In a production system this is where a push notification / SMS / email
    # would be sent to every caregiver linked to this patient.
    return alert


@router.patch("/{alert_id}/resolve", response_model=schemas.EmergencyOut)
def resolve_alert(alert_id: int, db: Session = Depends(get_db)):
    alert = db.query(models.EmergencyAlert).filter(models.EmergencyAlert.id == alert_id).first()
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")
    alert.status = "resolved"
    alert.resolved_at = datetime.utcnow()
    db.commit()
    db.refresh(alert)
    return alert


@router.get("/patient/{patient_id}", response_model=list[schemas.EmergencyOut])
def get_alerts(patient_id: int, db: Session = Depends(get_db)):
    return (
        db.query(models.EmergencyAlert)
        .filter(models.EmergencyAlert.patient_id == patient_id)
        .order_by(models.EmergencyAlert.triggered_at.desc())
        .all()
    )
