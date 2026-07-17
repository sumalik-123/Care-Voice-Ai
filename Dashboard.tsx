import { useEffect, useState } from "react";
import { getMedicines, getAppointments } from "../api/client";
import type { Medicine, Appointment, View } from "../types";
import SOSButton from "./SOSButton";

interface DashboardProps {
  patientId: number;
  patientName: string;
  onNavigate: (view: View) => void;
  speak: (text: string) => void;
}

export default function Dashboard({ patientId, patientName, onNavigate, speak }: DashboardProps) {
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getMedicines(patientId), getAppointments(patientId)])
      .then(([meds, appts]) => {
        setMedicines(meds);
        setAppointments(appts);
      })
      .finally(() => setLoading(false));
  }, [patientId]);

  const pending = medicines.filter((m) => !m.taken_today);
  const nextAppointment = appointments[0];

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-6">
      <section className="bg-white rounded-3xl shadow-soft p-6">
        <h1 className="text-3xl mb-1">Good to see you, {patientName}</h1>
        <p className="text-ink/70 text-lg">Here is everything for today, in one place.</p>
      </section>

      <div className="grid md:grid-cols-3 gap-4">
        <section className="md:col-span-2 space-y-4">
          <div className="bg-white rounded-3xl shadow-soft p-6">
            <h2 className="text-2xl mb-3">Today's medicines</h2>
            {loading ? (
              <p>Loading your medicines...</p>
            ) : pending.length === 0 ? (
              <p className="text-lg text-teal-dark font-semibold">🎉 All medicines taken. Well done!</p>
            ) : (
              <ul className="space-y-2">
                {pending.map((m) => (
                  <li key={m.id} className="flex items-center justify-between bg-teal-light/60 rounded-2xl px-4 py-3">
                    <span className="text-lg font-semibold">{m.name} ({m.dosage})</span>
                    <span className="text-ink/70">{m.scheduled_time}</span>
                  </li>
                ))}
              </ul>
            )}
            <button
              onClick={() => onNavigate("medicine")}
              className="tap-target mt-4 w-full rounded-2xl bg-teal text-white text-lg font-semibold py-3 hover:bg-teal-dark"
            >
              Open Medicine Journal
            </button>
          </div>

          <div className="bg-white rounded-3xl shadow-soft p-6">
            <h2 className="text-2xl mb-3">Next appointment</h2>
            {nextAppointment ? (
              <div className="bg-amber-light rounded-2xl px-4 py-3">
                <p className="text-lg font-semibold">Dr. {nextAppointment.doctor_name} — {nextAppointment.specialty}</p>
                <p className="text-ink/80">{nextAppointment.appointment_date} at {nextAppointment.appointment_time}</p>
                <p className="text-ink/70">{nextAppointment.location}</p>
              </div>
            ) : (
              <p>No appointments scheduled.</p>
            )}
            <button
              onClick={() => onNavigate("appointments")}
              className="tap-target mt-4 w-full rounded-2xl bg-teal text-white text-lg font-semibold py-3 hover:bg-teal-dark"
            >
              View all appointments
            </button>
          </div>
        </section>

        <section className="bg-white rounded-3xl shadow-soft p-6 flex flex-col items-center justify-center gap-4">
          <h2 className="text-2xl">Need help?</h2>
          <SOSButton patientId={patientId} speak={speak} />
          <button
            onClick={() => onNavigate("voice")}
            className="tap-target w-full rounded-2xl bg-amber text-teal-dark text-lg font-semibold py-3 hover:bg-amber-dark"
          >
            🎙️ Talk to your assistant
          </button>
        </section>
      </div>
    </div>
  );
}
