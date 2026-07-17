import { useEffect, useState } from "react";
import { getMedicines, markMedicineTaken } from "../api/client";
import type { Medicine } from "../types";

interface MedicineJournalProps {
  patientId: number;
  speak: (text: string) => void;
}

export default function MedicineJournal({ patientId, speak }: MedicineJournalProps) {
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    getMedicines(patientId).then(setMedicines).finally(() => setLoading(false));
  };

  useEffect(load, [patientId]);

  const handleToggle = async (med: Medicine) => {
    const updated = await markMedicineTaken(med.id, !med.taken_today);
    setMedicines((prev) => prev.map((m) => (m.id === med.id ? updated : m)));
    if (updated.taken_today) {
      speak(`Marked ${med.name} as taken. Great job staying on track.`);
    }
  };

  const readAloud = (med: Medicine) => {
    speak(`${med.name}, ${med.dosage}, at ${med.scheduled_time}. ${med.instructions || ""}`);
  };

  const takenCount = medicines.filter((m) => m.taken_today).length;

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-6">
      <section className="bg-white rounded-3xl shadow-soft p-6">
        <h1 className="text-3xl mb-1">Medicine Journal</h1>
        <p className="text-ink/70 text-lg">
          {loading ? "Loading..." : `${takenCount} of ${medicines.length} taken today`}
        </p>
        <div className="w-full h-4 bg-teal-light rounded-full mt-3 overflow-hidden">
          <div
            className="h-full bg-teal transition-all"
            style={{ width: medicines.length ? `${(takenCount / medicines.length) * 100}%` : "0%" }}
          />
        </div>
      </section>

      <section className="space-y-4">
        {medicines.map((med) => (
          <div
            key={med.id}
            className={`rounded-3xl shadow-soft p-5 flex items-center justify-between gap-4 ${
              med.taken_today ? "bg-teal-light/60" : "bg-white"
            }`}
          >
            <div className="flex-1">
              <p className="text-xl font-semibold">{med.name} — {med.dosage}</p>
              <p className="text-ink/70">Scheduled: {med.scheduled_time}</p>
              {med.instructions && <p className="text-ink/60 text-sm mt-1">{med.instructions}</p>}
            </div>
            <div className="flex flex-col gap-2">
              <button
                onClick={() => readAloud(med)}
                aria-label={`Read instructions for ${med.name} aloud`}
                className="tap-target rounded-2xl bg-amber-light text-teal-dark px-3 py-2 text-xl"
              >
                🔊
              </button>
              <button
                onClick={() => handleToggle(med)}
                className={`tap-target rounded-2xl px-3 py-2 font-semibold text-sm ${
                  med.taken_today
                    ? "bg-teal text-white"
                    : "bg-amber text-teal-dark hover:bg-amber-dark"
                }`}
              >
                {med.taken_today ? "✓ Taken" : "Mark taken"}
              </button>
            </div>
          </div>
        ))}
        {!loading && medicines.length === 0 && (
          <p className="text-center text-ink/60">No medicines on file yet.</p>
        )}
      </section>
    </div>
  );
}
