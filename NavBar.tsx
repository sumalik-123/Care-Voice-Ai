import type { View } from "../types";

interface NavBarProps {
  active: View;
  onNavigate: (view: View) => void;
  patientName: string;
}

const items: { id: View; label: string; icon: string }[] = [
  { id: "dashboard", label: "Home", icon: "🏠" },
  { id: "voice", label: "Talk", icon: "🎙️" },
  { id: "medicine", label: "Medicines", icon: "💊" },
  { id: "appointments", label: "Visits", icon: "📅" },
  { id: "caregiver", label: "Family View", icon: "👪" },
];

export default function NavBar({ active, onNavigate, patientName }: NavBarProps) {
  return (
    <header className="bg-teal text-white shadow-soft sticky top-0 z-30">
      <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
        <div>
          <p className="font-display text-2xl font-semibold leading-tight">CareVoice AI</p>
          <p className="text-teal-light text-sm">Hello, {patientName}</p>
        </div>
      </div>
      <nav
        aria-label="Main sections"
        className="max-w-5xl mx-auto px-2 pb-2 flex gap-2 overflow-x-auto"
      >
        {items.map((item) => {
          const isActive = item.id === active;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              aria-current={isActive ? "page" : undefined}
              className={`tap-target flex-1 min-w-[110px] flex flex-col items-center justify-center gap-1 rounded-2xl px-3 py-3 text-base font-semibold transition-colors ${
                isActive
                  ? "bg-amber text-teal-dark shadow-soft"
                  : "bg-teal-dark/40 text-white hover:bg-teal-dark/70"
              }`}
            >
              <span aria-hidden="true" className="text-2xl">{item.icon}</span>
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
