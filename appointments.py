"""
Appointments Management routes.
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app import models, schemas

router = APIRouter(prefix="/api/appointments", tags=["Appointments"])


@router.get("/patient/{patient_id}", response_model=list[schemas.AppointmentOut])
def get_appointments(patient_id: int, db: Session = Depends(get_db)):
    return (
        db.query(models.Appointment)
        .filter(models.Appointment.patient_id == patient_id)
        .order_by(models.Appointment.appointment_date.asc())
        .all()
    )


@router.post("/", response_model=schemas.AppointmentOut, status_code=201)
def create_appointment(payload: schemas.AppointmentCreate, db: Session = Depends(get_db)):
    appointment = models.Appointment(**payload.model_dump())
    db.add(appointment)
    db.commit()
    db.refresh(appointment)

    log = models.ActivityLog(
        patient_id=appointment.patient_id,
        activity_type="appointment",
        description=f"New appointment scheduled with Dr. {appointment.doctor_name} on {appointment.appointment_date}",
    )
    db.add(log)
    db.commit()

    return appointment


@router.delete("/{appointment_id}", status_code=204)
def delete_appointment(appointment_id: int, db: Session = Depends(get_db)):
    appointment = db.query(models.Appointment).filter(models.Appointment.id == appointment_id).first()
    if not appointment:
        raise HTTPException(status_code=404, detail="Appointment not found")
    db.delete(appointment)
    db.commit()
    return None
