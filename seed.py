"""
Seeds the database with one sample patient (Arthur) so the app is usable
immediately after setup, matching the demo scenarios in the project brief.

Run with:
    python -m app.seed
"""
from app.database import Base, engine, SessionLocal
from app import models

Base.metadata.create_all(bind=engine)


def run():
    db = SessionLocal()
    try:
        existing = db.query(models.Patient).filter(models.Patient.name == "Arthur Whitfield").first()
        if existing:
            print("Sample patient already exists, skipping seed.")
            return

        patient = models.Patient(
            name="Arthur Whitfield",
            age=78,
            condition_notes="Mild hypertension. Prefers slow, clear speech.",
        )
        db.add(patient)
        db.flush()

        db.add(models.Caregiver(
            patient_id=patient.id,
            name="Sarah Whitfield",
            relationship_to_patient="Daughter",
            phone="555-0142",
            email="sarah@example.com",
        ))

        db.add_all([
            models.Medicine(
                patient_id=patient.id, name="Lisinopril", dosage="10mg",
                instructions="Take with a full glass of water.",
                scheduled_time="08:00 AM", taken_today=False,
            ),
            models.Medicine(
                patient_id=patient.id, name="Metformin", dosage="500mg",
                instructions="Take with breakfast.",
                scheduled_time="08:30 AM", taken_today=True,
            ),
            models.Medicine(
                patient_id=patient.id, name="Atorvastatin", dosage="20mg",
                instructions="Take in the evening.",
                scheduled_time="08:00 PM", taken_today=False,
            ),
        ])

        db.add_all([
            models.Appointment(
                patient_id=patient.id, doctor_name="Emily Chen", specialty="Cardiology",
                appointment_date="2026-07-10", appointment_time="10:30 AM",
                location="Riverside Medical Center, Room 204",
                notes="Routine blood pressure check-up.",
            ),
            models.Appointment(
                patient_id=patient.id, doctor_name="Raj Patel", specialty="General Practice",
                appointment_date="2026-07-22", appointment_time="02:00 PM",
                location="Angamaly Family Clinic",
                notes="Annual physical.",
            ),
        ])

        db.add(models.ActivityLog(
            patient_id=patient.id, activity_type="login",
            description="Arthur logged into CareVoice AI",
        ))

        db.commit()
        print(f"Seeded patient '{patient.name}' with id={patient.id}")
    finally:
        db.close()


if __name__ == "__main__":
    run()
