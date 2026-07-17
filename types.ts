export interface Patient {
  id: number;
  name: string;
  age: number;
  condition_notes: string;
  created_at: string;
}

export interface Caregiver {
  id: number;
  patient_id: number;
  name: string;
  relationship_to_patient: string;
  phone: string;
  email: string;
}

export interface Medicine {
  id: number;
  patient_id: number;
  name: string;
  dosage: string;
  instructions: string;
  scheduled_time: string;
  taken_today: boolean;
  last_taken_at: string | null;
}

export interface Appointment {
  id: number;
  patient_id: number;
  doctor_name: string;
  specialty: string;
  appointment_date: string;
  appointment_time: string;
  location: string;
  notes: string;
}

export interface EmergencyAlert {
  id: number;
  patient_id: number;
  triggered_at: string;
  status: "active" | "resolved";
  message: string;
  resolved_at: string | null;
}

export interface ActivityLogEntry {
  id: number;
  patient_id: number;
  activity_type: string;
  description: string;
  timestamp: string;
}

export interface CaregiverDashboard {
  patient: Patient;
  medicines: Medicine[];
  compliance_rate: number;
  taken_count: number;
  missed_count: number;
  appointments: Appointment[];
  activity_logs: ActivityLogEntry[];
  active_alerts: EmergencyAlert[];
}

export interface ChatResponse {
  reply: string;
  used_fallback: boolean;
}

export type View = "dashboard" | "voice" | "medicine" | "appointments" | "caregiver";
