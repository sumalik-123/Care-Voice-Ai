"""
Medicine Journal routes: daily schedule, mark-as-taken, and compliance tracking.
"""
from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app import models, schemas

router = APIRouter(prefix="/api/medicines", tags=["Medicine Journal"])


@router.get("/patient/{patient_id}", response_model=list[schemas.MedicineOut])
def get_medicines(patient_id: int, db: Session = Depends(get_db)):
    return db.query(models.Medicine).filter(models.Medicine.patient_id == patient_id).all()


@router.post("/", response_model=schemas.MedicineOut, status_code=201)
def create_medicine(payload: schemas.MedicineCreate, db: Session = Depends(get_db)):
    medicine = models.Medicine(**payload.model_dump())
    db.add(medicine)
    db.commit()
    db.refresh(medicine)
    return medicine


@router.patch("/{medicine_id}/mark-taken", response_model=schemas.MedicineOut)
def mark_taken(medicine_id: int, payload: schemas.MedicineMarkTaken, db: Session = Depends(get_db)):
    medicine = db.query(models.Medicine).filter(models.Medicine.id == medicine_id).first()
    if not medicine:
        raise HTTPException(status_code=404, detail="Medicine not found")

    medicine.taken_today = payload.taken
    medicine.last_taken_at = datetime.utcnow() if payload.taken else None
    db.commit()
    db.refresh(medicine)

    log = models.ActivityLog(
        patient_id=medicine.patient_id,
        activity_type="medicine",
        description=f"{medicine.name} marked as {'taken' if payload.taken else 'not taken'}",
    )
    db.add(log)
    db.commit()

    return medicine


@router.post("/patient/{patient_id}/reset-daily", status_code=200)
def reset_daily(patient_id: int, db: Session = Depends(get_db)):
    """Resets all medicines back to 'not taken' — useful for demoing a new day."""
    meds = db.query(models.Medicine).filter(models.Medicine.patient_id == patient_id).all()
    for m in meds:
        m.taken_today = False
        m.last_taken_at = None
    db.commit()
    return {"reset": len(meds)}
