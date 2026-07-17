import axios from "axios";
import type {
  Patient, Medicine, Appointment, EmergencyAlert, CaregiverDashboard, ChatResponse,
} from "../types";

// The frontend only ever talks to the Express proxy (never FastAPI directly).
// The proxy forwards /api/* requests through to the FastAPI backend.
const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

export const api = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
});

// ---------- Patients ----------
export const getPatient = (id: number) =>
  api.get<Patient>(`/api/patients/${id}`).then((r) => r.data);

// ---------- Medicines ----------
export const getMedicines = (patientId: number) =>
  api.get<Medicine[]>(`/api/medicines/patient/${patientId}`).then((r) => r.data);

export const markMedicineTaken = (medicineId: number, taken: boolean) =>
  api.patch<Medicine>(`/api/medicines/${medicineId}/mark-taken`, { taken }).then((r) => r.data);

// ---------- Appointments ----------
export const getAppointments = (patientId: number) =>
  api.get<Appointment[]>(`/api/appointments/patient/${patientId}`).then((r) => r.data);

// ---------- Emergency ----------
export const triggerSOS = (patientId: number, message?: string) =>
  api.post<EmergencyAlert>("/api/emergency/trigger", { patient_id: patientId, message }).then((r) => r.data);

export const resolveAlert = (alertId: number) =>
  api.patch<EmergencyAlert>(`/api/emergency/${alertId}/resolve`).then((r) => r.data);

// ---------- Caregiver dashboard ----------
export const getCaregiverDashboard = (patientId: number) =>
  api.get<CaregiverDashboard>(`/api/caregiver/dashboard/${patientId}`).then((r) => r.data);

// ---------- AI chat ----------
export const sendChatMessage = (patientId: number, message: string) =>
  api.post<ChatResponse>("/api/chat/", { patient_id: patientId, message }).then((r) => r.data);
