import { useEffect, useState } from "react";
import confetti from "canvas-confetti";
import type { Phase, Round } from "@/lib/game";
import FitText from "./FitText";
import { OUTCOME_TEXT, scoreLine } from "./texts";
import type { Stage } from "./stage";

/** Så lenge står hjulene alene på vinnerne før navnene legges over. */
const WHEELS_ALONE_MS = 1500;

interface Props {
  phase: Phase;
  round: Round | null;
  stage: Stage;
  reducedMotion: boolean;
}

/** Vinnerne stort over skjermen ut resten av visningen. */
const ResultOverlay: React.FC<Props> = ({ phase, round, stage, reducedMotion }) => {
  const [openFor, setOpenFor] = useState<string | null>(null);
  const roundId = phase === "viser" && round?.wheels.length ? round.id : null;

  useEffect(() => {
    if (!roundId) return;
    const timer = window.setTimeout(() => {
      setOpenFor(roundId);
      if (reducedMotion) return;
      [0, 1].forEach((x) =>
        confetti({
          particleCount: 35, spread: 60, startVelocity: 55, ticks: 120, angle: x ? 120 : 60,
          origin: { x, y: 0.9 }, scalar: Math.max(1, window.innerHeight / 900), disableForReducedMotion: true,
        }),
      );
    }, WHEELS_ALONE_MS);
    return () => {
      window.clearTimeout(timer);
      confetti.reset();
    };
  }, [roundId, reducedMotion]);

  if (!roundId || openFor !== roundId) return null;
  const { wheels, goal } = round!;
  const { wide, u } = stage;
  const count = wheels.length;
  const maxWidth = wide ? window.innerWidth - 10 * u : window.innerWidth - 5.6 * u; // Feltet er 5,2 u smalere enn vinduet.
  const base = (wide ? [12, 9, 7.5] : [7.5, 6, 5])[count - 1] * u;
  const min = (wide ? 3.75 : 1.4) * u;

  return (
    <div className="s-over s-resultat" data-testid="resultat" data-antall={count} aria-hidden="true">
      {goal && <p className="s-overtekst">{scoreLine(goal)}</p>}
      <ul>
        {wheels.map((w) => {
          const { emoji, text } = OUTCOME_TEXT[w.outcome];
          return (
            <li key={w.playerId}>
              <FitText text={w.name} maxWidth={maxWidth} base={base} min={min} weight={900} data-testid="resultat-navn" data-navn={w.name} />
              <span className="s-utfall">
                <span>{emoji}</span> <span data-testid="resultat-utfall">{text}</span>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default ResultOverlay;
