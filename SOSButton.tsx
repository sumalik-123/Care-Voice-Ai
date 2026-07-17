import { useState } from "react";
import { triggerSOS } from "../api/client";
import type { EmergencyAlert } from "../types";

interface SOSButtonProps {
  patientId: number;
  onTriggered?: (alert: EmergencyAlert) => void;
  speak: (text: string) => void;
}

export default function SOSButton({ patientId, onTriggered, speak }: SOSButtonProps) {
  const [sending, setSending] = useState(false);
  const [justSent, setJustSent] = useState(false);

  const handlePress = async () => {
    if (sending) return;
    setSending(true);
    try {
      const alert = await triggerSOS(patientId, "Emergency SOS activated from the home screen");
      setJustSent(true);
      speak("I have let your family know. Please stay calm, help is on the way. Take a slow breath with me.");
      onTriggered?.(alert);
      setTimeout(() => setJustSent(false), 6000);
    } catch (err) {
      speak("I could not reach the emergency service right now. Please call your family directly if you can.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <button
        onClick={handlePress}
        disabled={sending}
        aria-label="Send emergency SOS alert to your caregiver"
        className="tap-target w-44 h-44 rounded-full bg-emergency hover:bg-emergency-dark active:scale-95
                   text-white text-3xl font-display font-bold shadow-soft border-8 border-emergency-light
                   flex flex-col items-center justify-center gap-1 transition-transform"
      >
        <span aria-hidden="true" className="text-5xl">🆘</span>
        SOS
      </button>
      <p className="text-sm text-ink/70 max-w-[220px] text-center">
        {justSent
          ? "Alert sent. Your caregiver has been notified."
          : "Press and hold if you need help right away."}
      </p>
    </div>
  );
}
