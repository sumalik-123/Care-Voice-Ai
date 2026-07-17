import { useEffect, useState } from "react";
import { getCaregiverDashboard, resolveAlert } from "../api/client";
import type { CaregiverDashboard as DashboardData } from "../types";

interface CaregiverMonitorProps {
  patientId: number;
}

export default function CaregiverMonitor({ patientId }: CaregiverMonitorProps) {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    getCaregiverDashboard(patientId).then(setData).finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    const interval = setInterval(load, 15000); // refresh every 15s for near real-time visibility
    return () => clearInterval(interval);
  }, [patientId]);

  const handleResolve = async (alertId: number) => {
    await resolveAlert(alertId);
    load();
  };

  if (loading && !data) {
    return <p className="text-center py-10">Loading caregiver dashboard...</p>;
  }
  if (!data) return null;

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-6">
      <section className="bg-white rounded-3xl shadow-soft p-6 flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl mb-1">Family View: {data.patient.name}</h1>
          <p className="text-ink/70">Age {data.patient.age} · {data.patient.condition_notes}</p>
        </div>
        <button
          onClick={load}
          className="tap-target rounded-2xl bg-teal text-white px-5 py-3 font-semibold hover:bg-teal-dark"
        >
          🔄 Refresh now
        </button>
      </section>

      {data.active_alerts.length > 0 && (
        <section className="bg-emergency-light border-2 border-emergency rounded-3xl p-5 space-y-3">
          <h2 className="text-xl font-bold text-emergency-dark">🆘 Active Emergency Alerts</h2>
          {data.active_alerts.map((alert) => (
            <div key={alert.id} className="flex items-center justify-between bg-white rounded-2xl px-4 py-3">
              <div>
                <p className="font-semibold">{alert.message}</p>
                <p className="text-sm text-ink/60">{new Date(alert.triggered_at).toLocaleString()}</p>
              </div>
              <button
                onClick={() => handleResolve(alert.id)}
                className="tap-target rounded-xl bg-emergency text-white px-4 py-2 font-semibold"
              >
                Mark resolved
              </button>
            </div>
          ))}
        </section>
      )}

      <div className="grid md:grid-cols-3 gap-4">
        <div className="bg-white rounded-3xl shadow-soft p-6 text-center">
          <p className="text-4xl font-display font-bold text-teal-dark">{data.compliance_rate}%</p>
          <p className="text-ink/70">Medication compliance</p>
        </div>
        <div className="bg-white rounded-3xl shadow-soft p-6 text-center">
          <p className="text-4xl font-display font-bold text-teal">{data.taken_count}</p>
          <p className="text-ink/70">Medicines taken today</p>
        </div>
        <div className="bg-white rounded-3xl shadow-soft p-6 text-center">
          <p className="text-4xl font-display font-bold text-emergency">{data.missed_count}</p>
          <p className="text-ink/70">Medicines missed today</p>
        </div>
      </div>

      <section className="bg-white rounded-3xl shadow-soft p-6">
        <h2 className="text-xl mb-3">Medicines</h2>
        <ul className="space-y-2">
          {data.medicines.map((m) => (
            <li key={m.id} className="flex justify-between px-4 py-2 rounded-xl bg-cream">
              <span>{m.name} ({m.dosage}) — {m.scheduled_time}</span>
              <span className={m.taken_today ? "text-teal-dark font-semibold" : "text-emergency font-semibold"}>
                {m.taken_today ? "Taken" : "Pending"}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-white rounded-3xl shadow-soft p-6">
        <h2 className="text-xl mb-3">Upcoming appointments</h2>
        <ul className="space-y-2">
          {data.appointments.map((a) => (
            <li key={a.id} className="px-4 py-2 rounded-xl bg-cream">
              {a.appointment_date} at {a.appointment_time} — Dr. {a.doctor_name} ({a.specialty})
            </li>
          ))}
          {data.appointments.length === 0 && <p className="text-ink/60">None scheduled.</p>}
        </ul>
      </section>

      <section className="bg-white rounded-3xl shadow-soft p-6">
        <h2 className="text-xl mb-3">Recent activity</h2>
        <ul className="space-y-2 max-h-72 overflow-y-auto">
          {data.activity_logs.map((log) => (
            <li key={log.id} className="text-sm px-4 py-2 rounded-xl bg-cream flex justify-between gap-4">
              <span>{log.description}</span>
              <span className="text-ink/50 whitespace-nowrap">{new Date(log.timestamp).toLocaleTimeString()}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
