interface TextZoomControlProps {
  zoom: number;
  onChange: (zoom: number) => void;
}

export default function TextZoomControl({ zoom, onChange }: TextZoomControlProps) {
  const step = 0.1;
  const min = 0.9;
  const max = 1.6;

  return (
    <div className="flex items-center gap-2 bg-white/70 rounded-2xl px-3 py-2 shadow-soft">
      <span className="text-sm font-semibold text-teal-dark" aria-hidden="true">Text size</span>
      <button
        className="tap-target rounded-xl bg-teal-light text-teal-dark font-bold text-xl px-3"
        onClick={() => onChange(Math.max(min, +(zoom - step).toFixed(1)))}
        aria-label="Decrease text size"
      >
        A-
      </button>
      <button
        className="tap-target rounded-xl bg-teal-light text-teal-dark font-bold text-xl px-3"
        onClick={() => onChange(Math.min(max, +(zoom + step).toFixed(1)))}
        aria-label="Increase text size"
      >
        A+
      </button>
    </div>
  );
}
