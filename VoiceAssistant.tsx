import { useEffect, useRef, useState } from "react";
import { sendChatMessage } from "../api/client";

interface VoiceAssistantProps {
  patientId: number;
  speak: (text: string) => void;
  speaking: boolean;
}

interface Turn {
  role: "patient" | "assistant";
  text: string;
}

// Minimal typing for the non-standard Web Speech API SpeechRecognition interface.
type SpeechRecognitionType = typeof window extends { webkitSpeechRecognition: infer T } ? T : any;

export default function VoiceAssistant({ patientId, speak, speaking }: VoiceAssistantProps) {
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [typedMessage, setTypedMessage] = useState("");
  const [turns, setTurns] = useState<Turn[]>([
    { role: "assistant", text: "Hello! You can press the microphone and ask me anything about your medicines or appointments." },
  ]);
  const [thinking, setThinking] = useState(false);
  const recognitionRef = useRef<any>(null);
  const supported = typeof window !== "undefined" &&
    ((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);

  useEffect(() => {
    if (!supported) return;
    const SpeechRecognitionCtor = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognitionCtor();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onresult = (event: any) => {
      let text = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        text += event.results[i][0].transcript;
      }
      setTranscript(text);
    };

    recognition.onend = () => {
      setListening(false);
    };

    recognitionRef.current = recognition;
  }, [supported]);

  const startListening = () => {
    if (!recognitionRef.current) return;
    setTranscript("");
    setListening(true);
    recognitionRef.current.start();
  };

  const stopListening = () => {
    recognitionRef.current?.stop();
    setListening(false);
    if (transcript.trim()) {
      handleSend(transcript.trim());
    }
  };

  const handleSend = async (message: string) => {
    if (!message.trim()) return;
    setTurns((prev) => [...prev, { role: "patient", text: message }]);
    setTranscript("");
    setTypedMessage("");
    setThinking(true);
    try {
      const response = await sendChatMessage(patientId, message);
      setTurns((prev) => [...prev, { role: "assistant", text: response.reply }]);
      speak(response.reply);
    } catch (err) {
      const fallback = "I'm having trouble connecting right now. Please try again in a moment.";
      setTurns((prev) => [...prev, { role: "assistant", text: fallback }]);
      speak(fallback);
    } finally {
      setThinking(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-6">
      <section className="bg-white rounded-3xl shadow-soft p-6 text-center">
        <h1 className="text-3xl mb-2">Voice Assistant</h1>
        <p className="text-ink/70 text-lg mb-6">Ask me about your medicines, appointments, or how you're feeling.</p>

        {supported ? (
          <button
            onClick={listening ? stopListening : startListening}
            aria-pressed={listening}
            className={`tap-target w-40 h-40 rounded-full mx-auto flex flex-col items-center justify-center gap-1
                        text-white text-xl font-semibold shadow-soft transition-colors ${
              listening ? "bg-emergency animate-pulse" : "bg-teal hover:bg-teal-dark"
            }`}
          >
            <span aria-hidden="true" className="text-5xl">🎙️</span>
            {listening ? "Listening..." : "Tap to talk"}
          </button>
        ) : (
          <p className="text-emergency font-semibold">
            Voice input isn't supported in this browser. Please try Chrome or Edge, or type your message below.
          </p>
        )}

        {transcript && (
          <p className="mt-4 text-lg italic text-ink/80">"{transcript}"</p>
        )}
        {speaking && <p className="mt-2 text-teal-dark font-semibold">🔊 Speaking...</p>}
        {thinking && <p className="mt-2 text-ink/60">Thinking...</p>}
      </section>

      <section className="bg-white rounded-3xl shadow-soft p-6">
        <h2 className="text-xl mb-3">Conversation</h2>
        <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
          {turns.map((turn, idx) => (
            <div
              key={idx}
              className={`rounded-2xl px-4 py-3 text-lg max-w-[85%] ${
                turn.role === "patient"
                  ? "bg-teal-light ml-auto text-ink"
                  : "bg-amber-light text-ink"
              }`}
            >
              {turn.text}
            </div>
          ))}
        </div>

        <form
          className="mt-4 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            handleSend(typedMessage);
          }}
        >
          <label htmlFor="typed-message" className="sr-only">Type a message</label>
          <input
            id="typed-message"
            className="tap-target flex-1 rounded-2xl border-2 border-teal-light px-4 text-lg"
            placeholder="Or type your question here..."
            value={typedMessage}
            onChange={(e) => setTypedMessage(e.target.value)}
          />
          <button
            type="submit"
            className="tap-target rounded-2xl bg-teal text-white px-5 font-semibold hover:bg-teal-dark"
          >
            Send
          </button>
        </form>
      </section>
    </div>
  );
}
