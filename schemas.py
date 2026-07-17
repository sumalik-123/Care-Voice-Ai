"""
Pydantic schemas used for request validation and response serialization.
"""
from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, ConfigDict


# ---------- Patient ----------
class PatientBase(BaseModel):
    name: str
    age: int
    condition_notes: Optional[str] = ""


class PatientCreate(PatientBase):
    pass


class PatientOut(PatientBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    created_at: datetime


# ---------- Caregiver ----------
class CaregiverBase(BaseModel):
    name: str
    relationship_to_patient: Optional[str] = "Family member"
    phone: Optional[str] = ""
    email: Optional[str] = ""


class CaregiverCreate(CaregiverBase):
    patient_id: int


class CaregiverOut(CaregiverBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    patient_id: int


# ---------- Medicine ----------
class MedicineBase(BaseModel):
    name: str
    dosage: str
    instructions: Optional[str] = ""
    scheduled_time: str


class MedicineCreate(MedicineBase):
    patient_id: int


class MedicineOut(MedicineBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    patient_id: int
    taken_today: bool
    last_taken_at: Optional[datetime] = None


class MedicineMarkTaken(BaseModel):
    taken: bool = True


# ---------- Appointment ----------
class AppointmentBase(BaseModel):
    doctor_name: str
    specialty: str
    appointment_date: str
    appointment_time: str
    location: Optional[str] = ""
    notes: Optional[str] = ""


class AppointmentCreate(AppointmentBase):
    patient_id: int


class AppointmentOut(AppointmentBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    patient_id: int


# ---------- Emergency ----------
class EmergencyCreate(BaseModel):
    patient_id: int
    message: Optional[str] = "Emergency SOS activated"


class EmergencyOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    patient_id: int
    triggered_at: datetime
    status: str
    message: str
    resolved_at: Optional[datetime] = None


# ---------- Activity Log ----------
class ActivityLogOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    patient_id: int
    activity_type: str
    description: str
    timestamp: datetime


# ---------- Caregiver dashboard summary ----------
class CaregiverDashboardOut(BaseModel):
    patient: PatientOut
    medicines: List[MedicineOut]
    compliance_rate: float
    taken_count: int
    missed_count: int
    appointments: List[AppointmentOut]
    activity_logs: List[ActivityLogOut]
    active_alerts: List[EmergencyOut]


# ---------- AI Chat ----------
class ChatRequest(BaseModel):
    patient_id: int
    message: str


class ChatResponse(BaseModel):
    reply: str
    used_fallback: bool = False
