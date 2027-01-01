import { useEffect, useRef, useState } from "react";

const EVENTS = [
  { emoji: "🟨", text: (n: string) => `Gult kort til ${n}!`, bg: "#fef08a" },
  { emoji: "🚩", text: (n: string) => `${n} tatt for offside!`, bg: "#fecaca" },
  { emoji: "⚽", text: (n: string) => `Frispark til ${n}!`, bg: "#bbf7d0" },
  { emoji: "🤿", text: (n: string) => `${n} tatt for filming!`, bg: "#fed7aa" },
  { emoji: "📐", text: (n: string) => `Corner til lag ${n}!`, bg: "#bfdbfe" },
  { emoji: "🤚", text: (n: string) => `Hands på ${n}!`, bg: "#fde68a" },
];

const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];

interface Props {
  names: string[];
  spins: number;
  /** Hvor lenge hendelsen står. */
  ms: number;
}

/** En fotballhendelse hvert femte spinn. Dekker overskriften over kampene, så ingenting flytter seg. */
const FootballEvents: React.FC<Props> = ({ names, spins, ms }) => {
  const [event, setEvent] = useState<{ emoji: string; text: string; bg: string } | null>(null);
  const latest = useRef({ names, ms });
  latest.current = { names, ms };
  const seen = useRef(spins);

  useEffect(() => {
    if (seen.current === spins) return;
    seen.current = spins;
    const { names, ms } = latest.current;
    if (spins === 0 || spins % 5 !== 0 || !names.length) return setEvent(null);
    const { emoji, text, bg } = pick(EVENTS);
    setEvent({ emoji, text: text(pick(names)), bg });
    const timer = window.setTimeout(() => setEvent(null), ms);
    return () => window.clearTimeout(timer);
  }, [spins]);

  if (!event) return null;
  return (
    <p className="s-hendelse" style={{ background: event.bg }}>
      <span aria-hidden="true">{event.emoji}</span>
      <span className="s-kutt">{event.text}</span>
    </p>
  );
};

export default FootballEvents;
