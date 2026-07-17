import { useEffect, useState, useCallback } from "react";
import type { View } from "./types";
import { getPatient } from "./api/client";
import NavBar from "./components/NavBar";
import TextZoomControl from "./components/TextZoomControl";
import Dashboard from "./components/Dashboard";
import VoiceAssistant from "./components/VoiceAssistant";
import MedicineJournal from "./components/MedicineJournal";
import Appointments from "./components/Appointments";
import CaregiverMonitor from "./components/CaregiverMonitor";

// For this single-household demo build, the active patient id is fixed to
// the seeded sample record (see backend/app/seed.py). In a multi-patient
// deployment this would come from a login / profile-selection step.
const ACTIVE_PATIENT_ID = 1;

export default function App() {
  const [view, setView] = useState<View>("dashboard");
  const [patientName, setPatientName] = useState("there");
  const [zoom, setZoom] = useState(1);
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    document.documentElement.style.setProperty("--zoom", String(zoom));
  }, [zoom]);

  useEffect(() => {
    getPatient(ACTIVE_PATIENT_ID)
      .then((p) => setPatientName(p.name.split(" ")[0]))
      .catch(() => setPatientName("there"));
  }, []);

  // Text-to-speech using the browser's built-in Web Speech API.
  const speak = useCallback((text: string) => {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9; // slightly slower, senior-friendly pace
    utterance.pitch = 1;
    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    window.speechSynthesis.speak(utterance);
  }, []);

  return (
    <div className="min-h-screen bg-cream">
      <NavBar active={view} onNavigate={setView} patientName={patientName} />

      <div className="max-w-5xl mx-auto px-4 pt-4 flex justify-end">
        <TextZoomControl zoom={zoom} onChange={setZoom} />
      </div>

      <main>
        {view === "dashboard" && (
          <Dashboard patientId={ACTIVE_PATIENT_ID} patientName={patientName} onNavigate={setView} speak={speak} />
        )}
        {view === "voice" && (
          <VoiceAssistant patientId={ACTIVE_PATIENT_ID} speak={speak} speaking={speaking} />
        )}
        {view === "medicine" && (
          <MedicineJournal patientId={ACTIVE_PATIENT_ID} speak={speak} />
        )}
        {view === "appointments" && (
          <Appointments patientId={ACTIVE_PATIENT_ID} speak={speak} />
        )}
        {view === "caregiver" && (
          <CaregiverMonitor patientId={ACTIVE_PATIENT_ID} />
        )}
      </main>

      <footer className="text-center text-ink/50 text-sm py-6">
        CareVoice AI — a warm companion for every day.
      </footer>
    </div>
  );
}
