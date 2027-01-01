import { DEFAULT_SETTINGS, mergeSettings, OUTCOME_IDS } from "./settings";
import { shotCounts } from "./stats";
import type {
  GameEvent, GameHistory, GameSettings, GameState, Goal, OutcomeId, Player, Rng, Round, WheelDraw,
} from "./types";

/** Nedtelling før et vanlig spinn. */
export const WARNING_MS = 10_000;
/** Målvarsel før spinn. */
export const GOAL_WARNING_MS = 3_000;
/** Hvor lenge «Ingen å trekke nå» står. */
export const EMPTY_SHOW_MS = 4_000;

export interface StepContext {
  now: number;
  rng: Rng;
  newId: () => string;
}

export const emptyHistory = (): GameHistory => ({ startedAt: null, spins: 0, entries: [], roster: {} });

export function createState(init: Partial<Pick<GameState, "players" | "settings" | "history">> = {}): GameState {
  return {
    running: false,
    phase: "stoppet",
    deadline: null,
    spinAt: null,
    waitFrom: null,
    activeGoal: null,
    goalQueue: [],
    round: null,
    players: init.players ?? [],
    settings: init.settings ?? DEFAULT_SETTINGS,
    history: init.history ?? emptyHistory(),
  };
}

/** Hele spillet: (tilstand, hendelse, tid, tilfeldighet) -> ny tilstand. Samme objekt tilbake betyr ingen endring. */
export function step(previous: GameState, event: GameEvent, ctx: StepContext): GameState {
  const state = limitWait(previous, ctx.now);
  switch (event.type) {
    case "START": {
      if (state.running) return state;
      const started = markStarted({ ...state, running: true }, ctx.now);
      return state.phase === "stoppet" ? planNext(started, ctx) : started;
    }
    case "STOP": {
      if (!state.running) return state;
      const stopped = { ...state, running: false, goalQueue: [] };
      return isPlanned(state) ? idle(stopped) : stopped;
    }
    case "SPIN_NOW":
      if (state.phase === "spinner" || state.phase === "viser") return state;
      return spin(markStarted(state, ctx.now), "manuell", ctx);
    case "TICK":
      return state.deadline !== null && ctx.now >= state.deadline ? advance(state, ctx) : state;
    case "GOALS":
      return addGoals(state, event.goals, ctx);
    case "SET_PLAYERS":
      return setPlayers(state, event.players);
    case "SET_SETTINGS":
      return setSettings(state, event.settings, ctx);
    case "CLEAR_HISTORY":
      return {
        ...state,
        history: {
          ...emptyHistory(),
          startedAt: state.running ? ctx.now : null,
          // Runden som går, trenger fortsatt navnene sine.
          roster: state.phase === "spinner" ? state.history.roster : {},
        },
      };
    case "NEW_NIGHT":
      return createState({ players: state.players, settings: state.settings });
  }
}

const isPlanned = (state: GameState) => state.phase === "venter" || state.phase === "varsler";

const idle = (state: GameState): GameState => ({
  ...state, phase: "stoppet", deadline: null, spinAt: null, waitFrom: null, activeGoal: null,
});

const markStarted = (state: GameState, now: number): GameState =>
  state.history.startedAt === null ? { ...state, history: { ...state.history, startedAt: now } } : state;

/** Fristen er passert: gjør neste overgang, aldri mer enn én. */
function advance(state: GameState, ctx: StepContext): GameState {
  switch (state.phase) {
    case "venter":
      // Er også spinAt passert (skjult fane), går vi rett til spinnet.
      return state.settings.warning && ctx.now < state.spinAt! ? wait(state, ctx.now) : spin(state, "tid", ctx);
    case "varsler":
      return spin(state, "tid", ctx);
    case "spinner":
      return showResult(state, ctx);
    case "viser":
      return planNext(state, ctx);
    default:
      return state;
  }
}

/** Etter Start eller et vist resultat: neste mål i køen, ny ventetid eller stopp. */
function planNext(state: GameState, ctx: StepContext): GameState {
  if (!state.running) return idle(state);
  const [goal, ...goalQueue] = state.goalQueue;
  if (goal) {
    const spinAt = ctx.now + GOAL_WARNING_MS;
    return { ...state, phase: "varsler", deadline: spinAt, spinAt, waitFrom: ctx.now, activeGoal: goal, goalQueue };
  }
  const { minTime, maxTime } = state.settings;
  const delay = Math.round((minTime + ctx.rng() * (maxTime - minTime)) * 1000);
  return wait({ ...state, spinAt: ctx.now + delay, waitFrom: ctx.now }, ctx.now);
}

/** Setter venter eller nedtelling ut fra spinAt. */
function wait(state: GameState, now: number): GameState {
  const { warning } = state.settings;
  const counting = warning && state.spinAt! - now <= WARNING_MS;
  return {
    ...state,
    phase: counting ? "varsler" : "venter",
    deadline: warning && !counting ? state.spinAt! - WARNING_MS : state.spinAt,
  };
}

/** Er klokken stilt bakover, flyttes tidspunktene så ingen fase varer lenger enn den skal. */
function limitWait(state: GameState, now: number): GameState {
  if (state.deadline === null) return state;
  const { phase, round, settings, spinAt, waitFrom } = state;
  const excess =
    phase === "venter" ? spinAt! - now - settings.maxTime * 1000
    : phase === "varsler" ? spinAt! - now - (state.activeGoal ? GOAL_WARNING_MS : WARNING_MS)
    : phase === "spinner" ? round!.startedAt - now
    : state.deadline - now - (round!.wheels.length ? settings.showSeconds * 1000 : EMPTY_SHOW_MS);
  if (excess <= 0) return state;
  return {
    ...state,
    deadline: state.deadline - excess,
    spinAt: spinAt === null ? null : spinAt - excess,
    waitFrom: waitFrom === null ? null : waitFrom - excess,
    round: phase === "spinner"
      ? { ...round!, startedAt: round!.startedAt - excess, endsAt: round!.endsAt - excess }
      : round,
  };
}

const pick = (rng: Rng, count: number) => Math.min(count - 1, Math.floor(rng() * count));

/** Uten noen utfall slått på gjelder bare «ta en shot». */
function drawOutcome(settings: GameSettings, rng: Rng): OutcomeId {
  const pool = OUTCOME_IDS.filter((id) => settings.outcomes[id].on)
    .flatMap((id) => Array<OutcomeId>(settings.outcomes[id].weight).fill(id));
  return pool.length ? pool[pick(rng, pool.length)] : "shot";
}

/** Trekker hele runden og låser den. */
function spin(state: GameState, trigger: "tid" | "manuell", ctx: StepContext): GameState {
  const { now, rng } = ctx;
  const { settings, history, activeGoal: goal } = state;
  const shots = shotCounts(history);
  const belowMax = (id: string) => settings.maxShots === null || (shots.get(id) ?? 0) < settings.maxShots;
  const rested = (id: string) => {
    const last = history.entries.find((e) => e.playerId === id);
    // Et treff fram i tid betyr at klokken er stilt bakover. Da skal ingen sperres.
    return !last || last.at > now || now - last.at >= settings.minGap * 1000;
  };
  const active = state.players.filter((p) => !p.paused);
  const candidates = active.filter((p) => belowMax(p.id) && rested(p.id)).map(({ id, name }) => ({ id, name }));

  const wheels: WheelDraw[] = [];
  const wheelCount = candidates.length && 1 + pick(rng, Math.min(settings.maxWheels, candidates.length));
  while (wheels.length < wheelCount) {
    // maxShots sjekkes på nytt, for «alle drikker» på forrige hjul kan ha fylt opp noen.
    const pool = candidates.filter((c) => belowMax(c.id) && !wheels.some((w) => w.playerId === c.id));
    if (!pool.length) break;
    const winner = pool[pick(rng, pool.length)];
    const outcome = drawOutcome(settings, rng);
    const drinkers =
      outcome === "shot" ? [winner.id] : outcome === "alle" ? active.map((p) => p.id).filter(belowMax) : [];
    for (const id of drinkers) shots.set(id, (shots.get(id) ?? 0) + 1);
    wheels.push({
      playerId: winner.id,
      name: winner.name,
      candidateIndex: candidates.indexOf(winner),
      outcome,
      drinkers,
      duration: 5500 + wheels.length * 1000,
    });
  }

  const empty = wheels.length === 0;
  const endsAt = now + (empty ? 0 : wheels[wheels.length - 1].duration);
  const round: Round = {
    id: ctx.newId(), trigger: goal ? "mål" : trigger, goal, startedAt: now, endsAt, candidates, wheels,
  };
  const involved = new Set(wheels.flatMap((w) => [w.playerId, ...w.drinkers]));
  const names = active.filter((p) => involved.has(p.id)).map((p) => [p.id, p.name]);
  return {
    ...idle(state),
    phase: empty ? "viser" : "spinner",
    deadline: empty ? now + EMPTY_SHOW_MS : endsAt,
    round,
    history: empty ? history : { ...history, roster: { ...history.roster, ...Object.fromEntries(names) } },
  };
}

/** Hjulene står: skriv historikk og vis resultatet. */
function showResult(state: GameState, { now, newId }: StepContext): GameState {
  const round = state.round!;
  const entries = round.wheels
    .map(({ playerId, name, outcome, drinkers }) => ({
      id: newId(), roundId: round.id, at: now, playerId, name, outcome, drinkers,
    }))
    .reverse();
  const { history } = state;
  return {
    ...state,
    phase: "viser",
    deadline: now + state.settings.showSeconds * 1000,
    history: {
      ...history,
      startedAt: history.startedAt ?? round.startedAt,
      spins: history.spins + 1,
      entries: [...entries, ...history.entries],
    },
  };
}

function addGoals(state: GameState, goals: Goal[], ctx: StepContext): GameState {
  if (!state.running) return state;
  const known = new Set([...state.goalQueue, state.activeGoal, state.round?.goal].map((g) => g?.id));
  const fresh = goals.filter((g) => !known.has(g.id));
  if (!fresh.length) return state;
  const queued = { ...state, goalQueue: [...state.goalQueue, ...fresh] };
  return state.phase === "venter" ? planNext(queued, ctx) : queued;
}

function setPlayers(state: GameState, players: Player[]): GameState {
  const renamed = players.filter((p) => (state.history.roster[p.id] ?? p.name) !== p.name);
  if (!renamed.length) return { ...state, players };
  const roster = { ...state.history.roster, ...Object.fromEntries(renamed.map((p) => [p.id, p.name])) };
  return { ...state, players, history: { ...state.history, roster } };
}

function setSettings(state: GameState, patch: Partial<GameSettings>, ctx: StepContext): GameState {
  const settings = mergeSettings(state.settings, patch);
  if (JSON.stringify(settings) === JSON.stringify(state.settings)) return state;
  const next = { ...state, settings };
  if (!isPlanned(state) || state.activeGoal) return next;
  const drawn = state.spinAt! - state.waitFrom!;
  const outside = drawn < settings.minTime * 1000 || drawn > settings.maxTime * 1000;
  // En nedtelling som er i gang, fullføres selv om tidsintervallet endres.
  return state.phase === "venter" && outside ? planNext(next, ctx) : wait(next, ctx.now);
}
