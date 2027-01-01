import { expect, it } from "vitest";
import { createState, EMPTY_SHOW_MS, GOAL_WARNING_MS, step, WARNING_MS } from "./engine";
import { addPlayers, renamePlayer } from "./players";
import { GameRunner } from "./runner";
import { counter, FakeClock, makeGoal, makePlayers, seededRng } from "./testUtils";
import type { GameSettings, GameState, OutcomeId } from "./types";

const RUNS = 1200;
const EVENTS = 60;

/** Lengste tid fasen kan vare fra nå. */
function longest(s: GameState): number {
  switch (s.phase) {
    case "venter": return s.settings.maxTime * 1000;
    case "varsler": return s.activeGoal ? GOAL_WARNING_MS : WARNING_MS;
    case "spinner": return Math.max(...s.round!.wheels.map((w) => w.duration));
    default: return s.round?.wheels.length ? 20_000 : EMPTY_SHOW_MS;
  }
}

function play(seed: number) {
  const rng = seededRng(seed);
  const int = (min: number, max: number) => min + Math.floor(rng() * (max - min + 1));
  const clock = new FakeClock();
  const newId = counter();
  const game = new GameRunner({ clock, rng, newId, initial: createState({ players: makePlayers(int(0, 8)) }) });
  const get = game.getState;
  const log: string[] = [];

  let previous = get();
  let started = 0;
  let finished = 0;
  let sinceReset = 0;
  let mayChangeRound = false;

  const check = (s: GameState) => {
    const why = `seed ${seed}: ${log.slice(-6).join(" > ")}`;
    // Maks én timer, og bare når noe er planlagt.
    expect(clock.activeTimers, why).toBe(s.phase === "stoppet" ? 0 : 1);
    expect(s.deadline === null, why).toBe(s.phase === "stoppet");
    if (s.deadline !== null) expect(s.deadline - clock.now(), why).toBeLessThanOrEqual(longest(s));
    // Aldri fast: når fristen passeres, går spillet alltid videre.
    if (s.phase === "spinner") {
      const after = step(s, { type: "TICK" }, { now: s.deadline!, rng: () => 0.5, newId: () => "x" });
      expect(after.phase, why).toBe("viser");
    }
    if (!s.running) {
      expect(["stoppet", "spinner", "viser"], why).toContain(s.phase);
      expect(s.goalQueue, why).toEqual([]);
    }
    if (s.round) {
      const ids = s.round.wheels.map((w) => w.playerId);
      expect(new Set(ids).size, why).toBe(ids.length);
      for (const w of s.round.wheels) expect(s.round.candidates[w.candidateIndex].id, why).toBe(w.playerId);
    }
  };

  game.subscribe((s) => {
    const newRound = s.round?.id !== previous.round?.id;
    if (newRound && s.round) {
      const why = `seed ${seed}: ${log.slice(-6).join(" > ")}`;
      expect(previous.phase, why).not.toBe("spinner");
      expect(s.running || mayChangeRound, `spinn etter stopp, ${why}`).toBe(true);
      if (s.round.wheels.length) started++;
    }
    if (previous.phase === "spinner" && s.phase === "viser") {
      finished++;
      sinceReset++;
    }
    if (previous.phase === "spinner" && s.phase === "spinner") expect(s.round!.wheels).toBe(previous.round!.wheels);
    previous = s;
    check(s);
  });

  const goals = () => Array.from({ length: int(1, 3) }, () => makeGoal(newId()));
  const settings = (): Partial<GameSettings> => {
    const ids: OutcomeId[] = ["shot", "del", "vann", "slipp", "alle"];
    const all: Partial<GameSettings>[] = [
      { minTime: int(0, 60) },
      { maxTime: int(0, 300) },
      { maxWheels: int(1, 3) },
      { warning: rng() < 0.5 },
      { showSeconds: int(4, 20) },
      { maxShots: rng() < 0.5 ? null : int(1, 5) },
      { minGap: rng() < 0.5 ? 0 : int(1, 600) },
      { outcomes: Object.fromEntries(ids.map((id) => [id, { on: rng() < 0.5, weight: int(1, 10) }])) as GameSettings["outcomes"] },
    ];
    return all[int(0, all.length - 1)];
  };
  const edit = (change: (s: GameState) => GameState["players"]) =>
    game.dispatch({ type: "SET_PLAYERS", players: change(get()) });
  const anyone = (s: GameState) => s.players[int(0, Math.max(0, s.players.length - 1))]?.id;

  const actions: Record<string, () => void> = {
    start: () => game.dispatch({ type: "START" }),
    stopp: () => game.dispatch({ type: "STOP" }),
    spinn: () => {
      mayChangeRound = true;
      game.dispatch({ type: "SPIN_NOW" });
      mayChangeRound = false;
    },
    slett: () => edit((s) => s.players.filter((p) => p.id !== anyone(s))),
    slettAlle: () => edit(() => []),
    pause: () => edit((s) => { const id = anyone(s); return s.players.map((p) => (p.id === id ? { ...p, paused: !p.paused } : p)); }),
    leggTil: () => edit((s) => addPlayers(s.players, `Gjest ${int(1, 20)}, Gjest ${int(1, 20)}`, s.history, newId).players),
    navn: () => edit((s) => renamePlayer(s.players, anyone(s) ?? "", `Gjest ${int(1, 20)}`).players),
    innstillinger: () => game.dispatch({ type: "SET_SETTINGS", settings: settings() }),
    mål: () => game.dispatch({ type: "GOALS", goals: goals() }),
    tøm: () => { sinceReset = 0; game.dispatch({ type: "CLEAR_HISTORY" }); },
    nyKveld: () => {
      sinceReset = 0;
      if (get().phase === "spinner") started--; // Runden avbrytes.
      game.dispatch({ type: "NEW_NIGHT" });
    },
    gå: () => clock.run(int(0, 20_000)),
    gåLenge: () => clock.run(int(0, 400_000)),
    forsinket: () => clock.run(int(0, 60_000), () => int(0, 5_000)),
    skjult: () => {
      const before = get().round?.id;
      clock.freeze(int(0, 5 * 3_600_000));
      const spins = started;
      game.dispatch({ type: "TICK" });
      // Skal ikke ta igjen flere spinn, heller ikke når den gamle timeren slipper til.
      clock.run(0);
      expect(started - spins).toBeLessThanOrEqual(1);
      if (!get().running) expect(get().round?.id).toBe(before);
    },
    tidligTick: () => game.dispatch({ type: "TICK" }),
    klokkeTilbake: () => { clock.adjust(-int(0, 7_200_000)); game.dispatch({ type: "TICK" }); },
  };
  // De viktigste trekkes oftere.
  const names = [...Object.keys(actions), "start", "start", "gå", "gå", "gåLenge", "gåLenge", "mål", "spinn", "leggTil"];
  const seen = new Set<string>();

  for (let i = 0; i < EVENTS; i++) {
    const name = names[int(0, names.length - 1)];
    log.push(name);
    actions[name]();
    check(get());
    seen.add(get().phase);
    const { history } = get();
    expect(history.spins).toBe(sinceReset);
    expect(new Set(history.entries.map((e) => e.roundId)).size).toBe(sinceReset);
  }

  log.push("avslutning");
  game.dispatch({ type: "STOP" });
  clock.run(60_000);
  expect(get().phase).toBe("stoppet");
  expect(started).toBe(finished);
  const last = get();
  clock.run(3_600_000);
  expect(get()).toBe(last);
  return { seen, finished };
}

it(`${RUNS} tilfeldige forløp holder reglene etter hver hendelse`, async () => {
  const seen = new Set<string>();
  let spins = 0;
  for (let seed = 1; seed <= RUNS; seed++) {
    // Uten pause får ikke Vitest svar fra testen på en treg maskin, og avslutter med feil.
    if (seed % 50 === 0) await new Promise((resolve) => setTimeout(resolve));
    const result = play(seed);
    result.seen.forEach((phase) => seen.add(phase));
    spins += result.finished;
  }
  // Forløpene må faktisk ha vært innom alt.
  expect([...seen].sort()).toEqual(["spinner", "stoppet", "varsler", "venter", "viser"]);
  expect(spins).toBeGreaterThan(RUNS * 2);
}, 240_000);
