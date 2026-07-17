"""
Patient & caregiver profile routes.
This project uses a lightweight single-household model (no password auth),
matching the "Authentication" module in the project plan: it exposes the
active patient profile and caregiver records used across the app.
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app import models, schemas

router = APIRouter(prefix="/api/patients", tags=["Patients & Authentication"])


@router.get("/", response_model=list[schemas.PatientOut])
def list_patients(db: Session = Depends(get_db)):
    return db.query(models.Patient).all()


@router.get("/{patient_id}", response_model=schemas.PatientOut)
def get_patient(patient_id: int, db: Session = Depends(get_db)):
    patient = db.query(models.Patient).filter(models.Patient.id == patient_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    return patient


@router.post("/", response_model=schemas.PatientOut, status_code=201)
def create_patient(payload: schemas.PatientCreate, db: Session = Depends(get_db)):
    patient = models.Patient(**payload.model_dump())
    db.add(patient)
    db.commit()
    db.refresh(patient)
    return patient


@router.get("/{patient_id}/caregivers", response_model=list[schemas.CaregiverOut])
def list_caregivers(patient_id: int, db: Session = Depends(get_db)):
    return db.query(models.Caregiver).filter(models.Caregiver.patient_id == patient_id).all()


@router.post("/caregivers", response_model=schemas.CaregiverOut, status_code=201)
def create_caregiver(payload: schemas.CaregiverCreate, db: Session = Depends(get_db)):
    caregiver = models.Caregiver(**payload.model_dump())
    db.add(caregiver)
    db.commit()
    db.refresh(caregiver)
    return caregiver
