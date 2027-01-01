import { useEffect, useRef, useState } from "react";
import type { GameState } from "@/lib/game";
import { playCountdownTick } from "@/lib/sounds";
import { OUTCOME_TEXT } from "./texts";

/** Hele sekunder igjen til spinAt, eller null når det ikke telles ned. Følger klokken. */
function useCountdown(spinAt: number | null): number | null {
  const [left, setLeft] = useState<number | null>(null);
  const played = useRef("");

  useEffect(() => {
    if (spinAt === null) return setLeft(null);
    let timer: number;
    const update = () => {
      window.clearTimeout(timer);
      const ms = spinAt - Date.now();
      const seconds = Math.min(10, Math.max(0, Math.ceil(ms / 1000)));
      setLeft(seconds);
      const key = `${spinAt}:${seconds}`;
      if (seconds > 0 && played.current !== key) {
        played.current = key;
        playCountdownTick(seconds);
      }
      if (ms > 0) timer = window.setTimeout(update, ms - (Math.ceil(ms / 1000) - 1) * 1000);
    };
    update();
    document.addEventListener("visibilitychange", update);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", update);
    };
  }, [spinAt]);

  return spinAt === null ? null : left;
}

function statusText({ phase, running, round, activeGoal, players }: GameState): string {
  const empty = players.length ? "Alle er på pause" : "Ingen er med ennå";
  const nobody = !players.some((p) => !p.paused);
  const many = (round?.wheels.length ?? 0) > 1;
  switch (phase) {
    case "stoppet":
      if (nobody) return empty;
      return round ? "Spillet er stoppet" : "Trykk Start når dere er klare";
    case "venter":
      return nobody ? empty : "Hjulet kan gå når som helst";
    case "varsler":
      if (nobody) return empty;
      return activeGoal ? `Mål for ${activeGoal.team}` : "Gjør dere klare";
    case "spinner":
      return running || round?.trigger === "manuell" ? (many ? "Hjulene går" : "Hjulet går") : "Stopper etter dette spinnet";
    case "viser":
      if (!round?.wheels.length) return "Ingen å trekke nå";
      return many ? "Hjulene har stoppet" : "Hjulet har stoppet";
  }
}

/** Feltet over hjulene: hva som skjer, og nedtellingen. Har samme størrelse hele tiden. */
const StatusBand: React.FC<{ state: GameState; children?: React.ReactNode }> = ({ state, children }) => {
  const { phase, activeGoal, round } = state;
  const seconds = useCountdown(phase === "varsler" && !activeGoal && state.players.some((p) => !p.paused) ? state.spinAt : null);

  return (
    <div className="s-status">
      <p role="status" aria-live="polite" data-testid="status">
        {statusText(state)}
        {phase === "viser" && !!round?.wheels.length && (
          <span className="sr-only">
            : {round.wheels.map((w) => `${w.name}, ${OUTCOME_TEXT[w.outcome].text}`).join(". ")}
          </span>
        )}
      </p>
      {seconds !== null && (
        <span className="s-nedtelling" data-testid="nedtelling" aria-hidden="true">{seconds}</span>
      )}
      {children}
    </div>
  );
};

export default StatusBand;
