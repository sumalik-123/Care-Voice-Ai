"""
SQLAlchemy ORM models:
- Patient        : senior citizen profile
- Caregiver      : family member linked to a patient
- Medicine       : medication + schedule for a patient
- MedicineLog    : a single "taken" / "missed" event for a medicine on a given day
- Appointment    : upcoming doctor visits
- EmergencyAlert : SOS activations
- ActivityLog    : general activity feed shown on the caregiver dashboard
"""
from datetime import datetime

from sqlalchemy import (
    Column, Integer, String, Boolean, DateTime, ForeignKey, Text
)
from sqlalchemy.orm import relationship

from app.database import Base


class Patient(Base):
    __tablename__ = "patients"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(120), nullable=False)
    age = Column(Integer, nullable=False)
    condition_notes = Column(Text, default="")
    created_at = Column(DateTime, default=datetime.utcnow)

    caregivers = relationship("Caregiver", back_populates="patient", cascade="all, delete-orphan")
    medicines = relationship("Medicine", back_populates="patient", cascade="all, delete-orphan")
    appointments = relationship("Appointment", back_populates="patient", cascade="all, delete-orphan")
    alerts = relationship("EmergencyAlert", back_populates="patient", cascade="all, delete-orphan")
    activity_logs = relationship("ActivityLog", back_populates="patient", cascade="all, delete-orphan")


class Caregiver(Base):
    __tablename__ = "caregivers"

    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("patients.id"), nullable=False)
    name = Column(String(120), nullable=False)
    relationship_to_patient = Column(String(60), default="Family member")
    phone = Column(String(30), default="")
    email = Column(String(120), default="")

    patient = relationship("Patient", back_populates="caregivers")


class Medicine(Base):
    __tablename__ = "medicines"

    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("patients.id"), nullable=False)
    name = Column(String(120), nullable=False)
    dosage = Column(String(60), nullable=False)
    instructions = Column(Text, default="")
    scheduled_time = Column(String(20), nullable=False)  # e.g. "08:00 AM"
    taken_today = Column(Boolean, default=False)
    last_taken_at = Column(DateTime, nullable=True)

    patient = relationship("Patient", back_populates="medicines")


class Appointment(Base):
    __tablename__ = "appointments"

    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("patients.id"), nullable=False)
    doctor_name = Column(String(120), nullable=False)
    specialty = Column(String(120), nullable=False)
    appointment_date = Column(String(20), nullable=False)  # "2026-07-10"
    appointment_time = Column(String(20), nullable=False)  # "10:30 AM"
    location = Column(String(200), default="")
    notes = Column(Text, default="")

    patient = relationship("Patient", back_populates="appointments")


class EmergencyAlert(Base):
    __tablename__ = "emergency_alerts"

    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("patients.id"), nullable=False)
    triggered_at = Column(DateTime, default=datetime.utcnow)
    status = Column(String(30), default="active")  # active | resolved
    message = Column(Text, default="Emergency SOS activated")
    resolved_at = Column(DateTime, nullable=True)

    patient = relationship("Patient", back_populates="alerts")


class ActivityLog(Base):
    __tablename__ = "activity_logs"

    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("patients.id"), nullable=False)
    activity_type = Column(String(60), nullable=False)  # medicine | appointment | emergency | voice | login
    description = Column(Text, nullable=False)
    timestamp = Column(DateTime, default=datetime.utcnow)

    patient = relationship("Patient", back_populates="activity_logs")
