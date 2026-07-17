import { useEffect, useState } from "react";
import { getAppointments } from "../api/client";
import type { Appointment } from "../types";

interface AppointmentsProps {
  patientId: number;
  speak: (text: string) => void;
}

export default function Appointments({ patientId, speak }: AppointmentsProps) {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAppointments(patientId).then(setAppointments).finally(() => setLoading(false));
  }, [patientId]);

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-6">
      <section className="bg-white rounded-3xl shadow-soft p-6">
        <h1 className="text-3xl mb-1">Your Appointments</h1>
        <p className="text-ink/70 text-lg">{loading ? "Loading..." : `${appointments.length} upcoming visit(s)`}</p>
      </section>

      <ol className="relative border-l-4 border-teal-light ml-4 space-y-8">
        {appointments.map((a) => (
          <li key={a.id} className="ml-6">
            <span className="absolute -left-[13px] flex items-center justify-center w-6 h-6 rounded-full bg-teal text-white text-xs">📅</span>
            <div className="bg-white rounded-3xl shadow-soft p-5">
              <p className="text-xl font-semibold text-teal-dark">{a.appointment_date} at {a.appointment_time}</p>
              <p className="text-lg font-semibold mt-1">Dr. {a.doctor_name} — {a.specialty}</p>
              <p className="text-ink/70">{a.location}</p>
              {a.notes && <p className="text-ink/60 text-sm mt-1">{a.notes}</p>}
              <button
                onClick={() =>
                  speak(
                    `Your appointment with Doctor ${a.doctor_name}, ${a.specialty}, is on ${a.appointment_date} at ${a.appointment_time}, at ${a.location}.`
                  )
                }
                className="tap-target mt-3 rounded-2xl bg-amber-light text-teal-dark px-4 py-2 font-semibold"
              >
                🔊 Read aloud
              </button>
            </div>
          </li>
        ))}
        {!loading && appointments.length === 0 && (
          <p className="text-ink/60">No appointments scheduled.</p>
        )}
      </ol>
    </div>
  );
}
