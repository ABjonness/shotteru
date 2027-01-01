import { useId } from "react";
import type { useGame } from "@/hooks/useGame";
import { OUTCOME_IDS, type OutcomeId, type OutcomeSetting } from "@/lib/game";
import { RadioTile, Slider, Toggle } from "./controls";
import { longTime, shortTime } from "./format";
import { MUTED } from "./styles";

const OUTCOMES: Record<OutcomeId, { label: string; hint?: string }> = {
  shot: { label: "Ta en shot" },
  del: { label: "Del ut en shot", hint: "Teller ikke på topplisten" },
  vann: { label: "Drikk vann" },
  slipp: { label: "Slipper unna" },
  alle: { label: "Alle drikker", hint: "Teller for alle som ikke er på pause" },
};

const GameOptions = ({ game }: { game: ReturnType<typeof useGame> }) => {
  const group = useId();
  const { updateSettings } = game;
  const { minTime, maxTime, maxWheels, warning, showSeconds, outcomes, maxShots, minGap } = game.state.settings;

  const active = OUTCOME_IDS.filter((id) => outcomes[id].on);
  const total = active.reduce((sum, id) => sum + outcomes[id].weight, 0);
  const setOutcome = (id: OutcomeId, change: Partial<OutcomeSetting>) =>
    updateSettings({ outcomes: { ...outcomes, [id]: { ...outcomes[id], ...change } } });

  return (
    <>
      <div>
        <p className="mb-2">
          {minTime === maxTime
            ? `Spinner etter ${shortTime(maxTime)}`
            : `Spinner tilfeldig mellom ${shortTime(minTime)} og ${shortTime(maxTime)}`}
        </p>
        <Slider
          label="Korteste ventetid"
          text={shortTime(minTime)}
          valueText={longTime(minTime)}
          value={minTime}
          min={0}
          max={1800}
          step={10}
          onChange={(value) => updateSettings({ minTime: value })}
        />
        <Slider
          label="Lengste ventetid"
          text={shortTime(maxTime)}
          valueText={longTime(maxTime)}
          value={maxTime}
          min={0}
          max={1800}
          step={10}
          onChange={(value) => updateSettings({ maxTime: value })}
        />
      </div>

      <fieldset>
        <legend className="mb-2">Maks antall hjul</legend>
        <div className="grid grid-cols-3 gap-2">
          {[1, 2, 3].map((n) => (
            <RadioTile key={n} name={`${group}-hjul`} checked={maxWheels === n} onSelect={() => updateSettings({ maxWheels: n })}>
              <span className="text-xl">{n}</span>
            </RadioTile>
          ))}
        </div>
      </fieldset>

      <Toggle
        label="Varsel før spinn"
        hint="Nedtelling de siste 10 sekundene"
        checked={warning}
        onChange={(value) => updateSettings({ warning: value })}
      />
      <Slider
        label="Hvor lenge resultatet står"
        text={shortTime(showSeconds)}
        valueText={longTime(showSeconds)}
        value={showSeconds}
        min={4}
        max={20}
        onChange={(value) => updateSettings({ showSeconds: value })}
      />

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 font-bold">Utfall</legend>
        {OUTCOME_IDS.map((id) => {
          const { on, weight } = outcomes[id];
          const last = on && active.length === 1;
          const percent = Math.round((weight / total) * 100);
          const { label, hint } = OUTCOMES[id];
          return (
            <div key={id}>
              <Toggle
                label={label}
                hint={last ? "Minst ett utfall må være på" : hint}
                checked={on}
                locked={last}
                onChange={(value) => setOutcome(id, { on: value })}
              />
              {on && !last && (
                <Slider
                  label={`Vekt for «${label}»`}
                  text={`${weight}, ca. ${percent} %`}
                  valueText={`${weight}, omtrent ${percent} prosent`}
                  value={weight}
                  min={1}
                  max={10}
                  onChange={(value) => setOutcome(id, { weight: value })}
                />
              )}
            </div>
          );
        })}
      </fieldset>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 font-bold">Grenser</legend>
        <Toggle
          label="Maks shots per person"
          checked={maxShots !== null}
          onChange={(value) => updateSettings({ maxShots: value ? 5 : null })}
        />
        {maxShots !== null && (
          <Slider
            label="Antall shots"
            text={String(maxShots)}
            value={maxShots}
            min={1}
            max={Math.max(20, maxShots)}
            onChange={(value) => updateSettings({ maxShots: value })}
          />
        )}
        <Toggle
          label="Minste tid mellom treff"
          hint="Hvor lenge en person er fri etter å ha blitt trukket"
          checked={minGap > 0}
          onChange={(value) => updateSettings({ minGap: value ? 600 : 0 })}
        />
        {minGap > 0 && (
          <Slider
            label="Tid mellom treff"
            text={shortTime(minGap)}
            valueText={longTime(minGap)}
            value={minGap}
            min={60}
            max={Math.max(3600, minGap)}
            step={60}
            onChange={(value) => updateSettings({ minGap: value })}
          />
        )}
        {(maxShots !== null || minGap > 0) && (
          <p className={`text-sm ${MUTED}`}>Kan ingen trekkes, hopper spillet over runden.</p>
        )}
      </fieldset>
    </>
  );
};

export default GameOptions;
