import React, { useEffect, useState } from "react";

interface FootballEvent {
  id: number;
  emoji: string;
  text: string;
  bg: string;
  border: string;
}

const EVENT_TEMPLATES = [
  { emoji: "🟨", template: (n: string) => `Gult kort til ${n}!`, bg: "#fef08a", border: "#eab308" },
  { emoji: "🚩", template: (n: string) => `${n} tatt for offside!`, bg: "#fecaca", border: "#ef4444" },
  { emoji: "⚽", template: (n: string) => `Frispark til ${n}!`, bg: "#bbf7d0", border: "#22c55e" },
  { emoji: "🤿", template: (n: string) => `${n} tatt for filming!`, bg: "#fed7aa", border: "#f97316" },
  { emoji: "📐", template: (n: string) => `Corner til lag ${n}!`, bg: "#bfdbfe", border: "#3b82f6" },
  { emoji: "🤚", template: (n: string) => `Hands på ${n}!`, bg: "#fde68a", border: "#d97706" },
];

let eventId = 0;

interface FootballEventsProps {
  names: string[];
  spinCount: number;
}

const FootballEvents: React.FC<FootballEventsProps> = ({ names, spinCount }) => {
  const [event, setEvent] = useState<FootballEvent | null>(null);

  useEffect(() => {
    if (spinCount === 0 || spinCount % 5 !== 0 || names.length === 0) return;

    const name = names[Math.floor(Math.random() * names.length)];
    const tmpl = EVENT_TEMPLATES[Math.floor(Math.random() * EVENT_TEMPLATES.length)];
    const evt: FootballEvent = {
      id: ++eventId,
      emoji: tmpl.emoji,
      text: tmpl.template(name),
      bg: tmpl.bg,
      border: tmpl.border,
    };
    setEvent(evt);

    const timer = setTimeout(() => setEvent(null), 15000);
    return () => clearTimeout(timer);
  }, [spinCount, names]);

  if (!event) return null;

  return (
    <div
      className="w-full flex justify-center animate-fade-in mb-2"
    >
      <div
        className="px-6 py-4 rounded-2xl shadow-xl font-black text-xl text-gray-900 flex items-center gap-3"
        style={{
          background: event.bg,
          border: `3px solid ${event.border}`,
          animation: "fade-in 0.5s ease-out",
        }}
      >
        <span className="text-3xl">{event.emoji}</span>
        {event.text}
      </div>
    </div>
  );
};

export default FootballEvents;
