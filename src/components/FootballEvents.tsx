import React, { useEffect, useState, useCallback } from "react";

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
  active: boolean;
}

const FootballEvents: React.FC<FootballEventsProps> = ({ names, active }) => {
  const [events, setEvents] = useState<FootballEvent[]>([]);

  const spawnEvent = useCallback(() => {
    if (names.length === 0) return;
    const name = names[Math.floor(Math.random() * names.length)];
    const tmpl = EVENT_TEMPLATES[Math.floor(Math.random() * EVENT_TEMPLATES.length)];
    const evt: FootballEvent = {
      id: ++eventId,
      emoji: tmpl.emoji,
      text: tmpl.template(name),
      bg: tmpl.bg,
      border: tmpl.border,
    };
    setEvents((prev) => [...prev, evt]);
    setTimeout(() => {
      setEvents((prev) => prev.filter((e) => e.id !== evt.id));
    }, 4000);
  }, [names]);

  useEffect(() => {
    if (!active || names.length === 0) return;
    const schedule = () => 30000 + Math.random() * 60000;
    let timeout = setTimeout(function tick() {
      spawnEvent();
      timeout = setTimeout(tick, schedule());
    }, schedule());
    return () => clearTimeout(timeout);
  }, [active, names, spawnEvent]);

  if (events.length === 0) return null;

  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 flex flex-col gap-2 pointer-events-none">
      {events.map((evt) => (
        <div
          key={evt.id}
          className="animate-fade-in px-5 py-3 rounded-xl shadow-lg font-bold text-lg text-gray-900 flex items-center gap-2"
          style={{
            background: evt.bg,
            border: `2px solid ${evt.border}`,
            animation: "fade-in 0.4s ease-out, fade-out 0.4s ease-in 3.6s forwards",
          }}
        >
          <span className="text-2xl">{evt.emoji}</span>
          {evt.text}
        </div>
      ))}
    </div>
  );
};

export default FootballEvents;
