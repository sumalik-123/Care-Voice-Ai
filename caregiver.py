"""
Caregiver Monitor routes. Aggregates medication compliance, activity logs,
appointments, and emergency alerts into a single dashboard payload.
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app import models, schemas

router = APIRouter(prefix="/api/caregiver", tags=["Caregiver Monitor"])


@router.get("/dashboard/{patient_id}", response_model=schemas.CaregiverDashboardOut)
def get_dashboard(patient_id: int, db: Session = Depends(get_db)):
    patient = db.query(models.Patient).filter(models.Patient.id == patient_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")

    medicines = db.query(models.Medicine).filter(models.Medicine.patient_id == patient_id).all()
    taken_count = sum(1 for m in medicines if m.taken_today)
    missed_count = len(medicines) - taken_count
    compliance_rate = round((taken_count / len(medicines)) * 100, 1) if medicines else 100.0

    appointments = (
        db.query(models.Appointment)
        .filter(models.Appointment.patient_id == patient_id)
        .order_by(models.Appointment.appointment_date.asc())
        .all()
    )

    activity_logs = (
        db.query(models.ActivityLog)
        .filter(models.ActivityLog.patient_id == patient_id)
        .order_by(models.ActivityLog.timestamp.desc())
        .limit(25)
        .all()
    )

    active_alerts = (
        db.query(models.EmergencyAlert)
        .filter(models.EmergencyAlert.patient_id == patient_id, models.EmergencyAlert.status == "active")
        .order_by(models.EmergencyAlert.triggered_at.desc())
        .all()
    )

    return schemas.CaregiverDashboardOut(
        patient=patient,
        medicines=medicines,
        compliance_rate=compliance_rate,
        taken_count=taken_count,
        missed_count=missed_count,
        appointments=appointments,
        activity_logs=activity_logs,
        active_alerts=active_alerts,
    )
