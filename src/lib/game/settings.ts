import type { GameSettings, OutcomeId, OutcomeSetting } from "./types";

export const OUTCOME_IDS: OutcomeId[] = ["shot", "del", "vann", "slipp", "alle"];

export const DEFAULT_SETTINGS: GameSettings = {
  minTime: 180,
  maxTime: 600,
  maxWheels: 3,
  warning: true,
  showSeconds: 8,
  outcomes: {
    shot: { on: true, weight: 1 },
    del: { on: false, weight: 1 },
    vann: { on: false, weight: 1 },
    slipp: { on: false, weight: 1 },
    alle: { on: false, weight: 1 },
  },
  maxShots: null,
  minGap: 0,
};

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null;

const int = (value: unknown, min: number, max: number, fallback: number): number => {
  const n = typeof value === "number" ? Math.round(value) : NaN;
  return n >= min && n <= max ? n : fallback;
};

const bool = (value: unknown, fallback: boolean) => (typeof value === "boolean" ? value : fallback);

/** Legger endringer oppå gjeldende innstillinger. Ugyldige verdier overses. */
export function mergeSettings(base: GameSettings, patch: unknown): GameSettings {
  const p = isObject(patch) ? patch : {};
  const patchOutcomes = isObject(p.outcomes) ? p.outcomes : {};
  const outcomes = {} as Record<OutcomeId, OutcomeSetting>;
  for (const id of OUTCOME_IDS) {
    const o = isObject(patchOutcomes[id]) ? (patchOutcomes[id] as Record<string, unknown>) : {};
    outcomes[id] = { on: bool(o.on, base.outcomes[id].on), weight: int(o.weight, 1, 10, base.outcomes[id].weight) };
  }

  let minTime = int(p.minTime, 0, 1800, base.minTime);
  let maxTime = int(p.maxTime, 0, 1800, base.maxTime);
  // Den grensen som ble endret, vinner over den andre.
  if (minTime > maxTime) {
    if (minTime === base.minTime) minTime = maxTime;
    else maxTime = minTime;
  }

  return {
    minTime,
    maxTime,
    maxWheels: int(p.maxWheels, 1, 3, base.maxWheels),
    warning: bool(p.warning, base.warning),
    showSeconds: int(p.showSeconds, 4, 20, base.showSeconds),
    outcomes,
    maxShots: p.maxShots === null ? null : int(p.maxShots, 1, 999, base.maxShots ?? 0) || null,
    minGap: int(p.minGap, 0, 86_400, base.minGap),
  };
}
