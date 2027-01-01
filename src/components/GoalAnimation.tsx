import type { Goal } from "@/lib/game";
import FitText from "./game/FitText";
import { scoreLine } from "./game/texts";
import type { Stage } from "./game/stage";

/** Målvarselet som står de tre sekundene før hjulet går. */
const GoalAnimation: React.FC<{ goal: Goal; stage: Stage }> = ({ goal, stage: { u, wide } }) => {
  const maxWidth = window.innerWidth - (wide ? 10 : 5.6) * u;
  const scorer = [goal.player, goal.minute && `${goal.minute}. minutt`].filter(Boolean).join(", ");
  return (
    <div className="s-over s-mal" data-testid="mål" aria-hidden="true">
      <FitText text="⚽ MÅL!" maxWidth={maxWidth} base={(wide ? 13 : 7) * u} min={3 * u} weight={900} />
      <FitText text={goal.team} maxWidth={maxWidth} base={(wide ? 7.5 : 5) * u} min={2 * u} weight={900} />
      <FitText text={scoreLine(goal)} maxWidth={maxWidth} base={(wide ? 4 : 2.6) * u} min={1.6 * u} />
      {scorer && <FitText text={scorer} maxWidth={maxWidth} base={(wide ? 3 : 2.2) * u} min={1.6 * u} weight={600} />}
    </div>
  );
};

export default GoalAnimation;
