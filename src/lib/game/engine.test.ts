import { describe, expect, it } from "vitest";
import { createState } from "./engine";
import { GameRunner } from "./runner";
import { DEFAULT_SETTINGS, mergeSettings } from "./settings";
import { shotCounts } from "./stats";
import { counter, FakeClock, makeGoal, makePlayers, seededRng } from "./testUtils";
import type { GameSettings } from "./types";

function setup(patch: Partial<GameSettings> = {}, count = 5) {
  const clock = new FakeClock();
  const game = new GameRunner({
    clock, rng: seededRng(7), newId: counter(),
    initial: createState({ players: makePlayers(count), settings: mergeSettings(DEFAULT_SETTINGS, patch) }),
  });
  const phases: string[] = [];
  game.subscribe((s) => phases.at(-1) !== s.phase && phases.push(s.phase));
  const get = game.getState;
  const roundMs = () => get().round!.endsAt - get().round!.startedAt;
  return { clock, game, get, phases, roundMs, send: game.dispatch };
}
const fixed = { minTime: 60, maxTime: 60 };

describe("vanlig gang", () => {
  it("venter, varsler, spinner, viser og venter igjen", () => {
    const { clock, get, send, roundMs } = setup(fixed);
    const t0 = clock.now();
    send({ type: "START" });
    expect(get()).toMatchObject({ phase: "venter", spinAt: t0 + 60_000, deadline: t0 + 50_000, waitFrom: t0 });
    clock.run(50_000);
    expect(get()).toMatchObject({ phase: "varsler", spinAt: t0 + 60_000, activeGoal: null });
    clock.run(10_000);
    expect(get()).toMatchObject({ phase: "spinner", spinAt: null, round: { trigger: "tid", startedAt: t0 + 60_000 } });
    expect(get().history.entries).toEqual([]);
    clock.run(roundMs());
    expect(get().phase).toBe("viser");
    expect(get().history.spins).toBe(1);
    expect(get().history.entries).toHaveLength(get().round!.wheels.length);
    clock.run(7_999);
    expect(get().phase).toBe("viser");
    clock.run(1);
    // Ventetiden starter når visningen er over, og runden beholdes på skjermen.
    expect(get()).toMatchObject({ phase: "venter", waitFrom: clock.now(), spinAt: clock.now() + 60_000 });
    expect(get().round).not.toBeNull();
  });

  it("hopper over nedtellingen når varselet er av", () => {
    const { clock, send, phases } = setup({ ...fixed, warning: false });
    send({ type: "START" });
    clock.run(60_000);
    expect(phases).toEqual(["venter", "spinner"]);
  });

  it("går rett til nedtelling når ventetiden er under ti sekunder", () => {
    const { clock, get, send } = setup({ minTime: 4, maxTime: 4 });
    send({ type: "START" });
    expect(get()).toMatchObject({ phase: "varsler", spinAt: clock.now() + 4_000 });
  });

  it("gir «Ingen å trekke nå» i fire sekunder uten å telle som spinn", () => {
    const { clock, get, send } = setup(fixed, 0);
    send({ type: "START" });
    clock.run(60_000);
    expect(get()).toMatchObject({ phase: "viser", round: { wheels: [] }, deadline: clock.now() + 4_000 });
    clock.run(4_000);
    expect(get()).toMatchObject({ phase: "venter", history: { spins: 0, entries: [] } });
  });
});

describe("start, stopp og spinn nå", () => {
  it("stopper uansett når det skjer, og lar et spinn som går fullføre og telle", () => {
    for (let at = 0; at < 90_000; at += 500) {
      const { clock, get, send } = setup(fixed);
      send({ type: "START" });
      clock.run(at);
      const { round, phase } = get();
      send({ type: "STOP" });
      clock.run(3_600_000);
      expect(get()).toMatchObject({ phase: "stoppet", deadline: null, running: false });
      expect(get().round?.id).toBe(round?.id);
      expect(get().history.spins).toBe(round ? 1 : 0);
      if (phase === "spinner") expect(get().history.entries).toHaveLength(round!.wheels.length);
      expect(clock.activeTimers).toBe(0);
    }
  });

  it("stopp og start midt i et spinn gir én timer og samme runde", () => {
    const { clock, get, send } = setup(fixed);
    send({ type: "SPIN_NOW" });
    send({ type: "START" });
    send({ type: "STOP" });
    send({ type: "START" });
    const { round } = get();
    expect(get()).toMatchObject({ phase: "spinner", running: true });
    expect(clock.activeTimers).toBe(1);
    clock.run(30_000);
    expect(get().round).toBe(round);
    expect(get().phase).toBe("venter");
    expect(get().history.spins).toBe(1);
  });

  it("spinn nå virker i stoppet, venter og varsler, og overses ellers", () => {
    const { clock, get, send, roundMs } = setup(fixed);
    send({ type: "SPIN_NOW" });
    expect(get()).toMatchObject({ phase: "spinner", running: false, round: { trigger: "manuell" } });
    expect(get().history.startedAt).toBe(clock.now());
    const first = get().round!.id;
    send({ type: "SPIN_NOW" });
    clock.run(roundMs());
    send({ type: "SPIN_NOW" });
    expect(get()).toMatchObject({ phase: "viser", round: { id: first } });
    clock.run(8_000);
    expect(get()).toMatchObject({ phase: "stoppet", deadline: null });

    send({ type: "START" });
    for (const wait of [1_000, 55_000]) {
      clock.run(wait);
      send({ type: "SPIN_NOW" });
      expect(get()).toMatchObject({ phase: "spinner", round: { trigger: "manuell" } });
      clock.run(roundMs() + 8_000);
      expect(get()).toMatchObject({ phase: "venter", spinAt: clock.now() + 60_000 });
    }
    expect(get().history.spins).toBe(3);
  });
});

describe("mål", () => {
  it("gir målvarsel på tre sekunder og ett spinn per mål, også for mål i kø", () => {
    const { clock, get, send, roundMs } = setup(fixed);
    send({ type: "GOALS", goals: [makeGoal("før")] });
    expect(get().goalQueue).toEqual([]);
    send({ type: "START" });
    clock.run(5_000);
    send({ type: "GOALS", goals: [makeGoal("a"), makeGoal("b")] });
    expect(get()).toMatchObject({ phase: "varsler", activeGoal: { id: "a" }, spinAt: clock.now() + 3_000 });
    clock.run(3_000);
    expect(get()).toMatchObject({ phase: "spinner", activeGoal: null, round: { trigger: "mål", goal: { id: "a" } } });
    send({ type: "GOALS", goals: [makeGoal("a"), makeGoal("b"), makeGoal("c")] });
    expect(get().goalQueue.map((g) => g.id)).toEqual(["b", "c"]);
    for (const id of ["b", "c"]) {
      clock.run(roundMs() + 8_000);
      expect(get().activeGoal!.id).toBe(id);
      clock.run(3_000);
      expect(get().round!.goal!.id).toBe(id);
    }
    clock.run(roundMs() + 8_000);
    expect(get()).toMatchObject({ phase: "venter", history: { spins: 3 } });
  });

  it("stopp tømmer køen, og spinn nå under målvarsel bruker målet", () => {
    const { clock, get, send } = setup(fixed);
    send({ type: "START" });
    send({ type: "GOALS", goals: [makeGoal("a"), makeGoal("b")] });
    send({ type: "SPIN_NOW" });
    expect(get().round).toMatchObject({ trigger: "mål", goal: { id: "a" } });
    send({ type: "STOP" });
    send({ type: "START" });
    expect(get().goalQueue).toEqual([]);
    clock.run(30_000);
    expect(get()).toMatchObject({ phase: "venter", history: { spins: 1 } });
  });

  it("målvarsel vises selv om nedtellingen er slått av", () => {
    const { get, send } = setup({ ...fixed, warning: false });
    send({ type: "START" });
    send({ type: "GOALS", goals: [makeGoal("a")] });
    expect(get().phase).toBe("varsler");
  });
});

describe("låst runde og endringer underveis", () => {
  it("fullfører runden når alle slettes midt i spinnet", () => {
    const { clock, get, send, roundMs } = setup(fixed);
    send({ type: "START" });
    clock.run(60_000);
    const { round } = get();
    send({ type: "SET_PLAYERS", players: [] });
    send({ type: "SET_SETTINGS", settings: { maxWheels: 1, minTime: 0, maxTime: 30 } });
    expect(get().round).toBe(round);
    clock.run(roundMs());
    expect(get().phase).toBe("viser");
    const entries = get().history.entries;
    expect(entries.map((e) => e.playerId).sort()).toEqual(round!.wheels.map((w) => w.playerId).sort());
    for (const e of entries) expect(get().history.roster[e.playerId]).toBe(e.name);
  });

  it("beholder ventetiden når den passer i det nye intervallet, ellers trekkes en ny", () => {
    const { clock, get, send } = setup(fixed);
    send({ type: "START" });
    const { spinAt } = get();
    clock.run(5_000);
    send({ type: "SET_SETTINGS", settings: { minTime: 30, maxTime: 90 } });
    expect(get().spinAt).toBe(spinAt);
    send({ type: "SET_SETTINGS", settings: { minTime: 300, maxTime: 300 } });
    expect(get()).toMatchObject({ spinAt: clock.now() + 300_000, waitFrom: clock.now() });
  });

  it("varselet kan slås av og på mens det telles ned", () => {
    const { clock, get, send } = setup(fixed);
    send({ type: "START" });
    clock.run(52_000);
    const { spinAt } = get();
    send({ type: "SET_SETTINGS", settings: { warning: false } });
    expect(get()).toMatchObject({ phase: "venter", deadline: spinAt, spinAt });
    send({ type: "SET_SETTINGS", settings: { warning: true } });
    expect(get()).toMatchObject({ phase: "varsler", deadline: spinAt, spinAt });
  });

  it("gir samme objekt tilbake når ingenting endres", () => {
    const { get, send } = setup();
    const before = get();
    send({ type: "TICK" });
    send({ type: "STOP" });
    send({ type: "SET_SETTINGS", settings: { minTime: 180, maxTime: NaN } });
    expect(get()).toBe(before);
  });

  it("tømmer historikken, og ny kveld beholder deltakere og innstillinger", () => {
    const { clock, get, send } = setup(fixed);
    send({ type: "START" });
    clock.run(62_000);
    send({ type: "CLEAR_HISTORY" });
    clock.run(6_000);
    expect(get().history.spins).toBe(1);
    for (const e of get().history.entries) expect(get().history.roster[e.playerId]).toBe(e.name);
    const { players, settings } = get();
    send({ type: "NEW_NIGHT" });
    expect(get()).toEqual(createState({ players, settings }));
    expect(clock.activeTimers).toBe(0);
  });
});

describe("skjult fane og klokke", () => {
  it("tar én overgang per forfalt frist og regner videre fra da fanen våknet", () => {
    const { clock, get, send } = setup(fixed);
    send({ type: "START" });
    clock.freeze(3_600_000);
    send({ type: "TICK" });
    expect(get()).toMatchObject({ phase: "spinner", round: { startedAt: clock.now() } });
    clock.freeze(3_600_000);
    send({ type: "TICK" });
    expect(get()).toMatchObject({ phase: "viser", deadline: clock.now() + 8_000, history: { spins: 1 } });
    clock.freeze(3_600_000);
    send({ type: "TICK" });
    expect(get()).toMatchObject({ phase: "venter", spinAt: clock.now() + 60_000, history: { spins: 1 } });
  });

  it("venter aldri lenger enn maks ventetid når klokken stilles bakover", () => {
    const { clock, get, send } = setup(fixed);
    send({ type: "START" });
    clock.adjust(-86_400_000);
    send({ type: "TICK" });
    expect(get().spinAt).toBe(clock.now() + 60_000);
    clock.run(61_000);
    expect(get().phase).toBe("spinner");
    clock.adjust(-86_400_000);
    send({ type: "TICK" });
    clock.run(8_000);
    expect(get().phase).toBe("viser");
  });
});

it("fire timer: historikken stemmer med resultatene som ble vist", () => {
  const { clock, game, get, send } = setup(
    { minTime: 10, maxTime: 120, outcomes: { ...DEFAULT_SETTINGS.outcomes, alle: { on: true, weight: 1 }, vann: { on: true, weight: 2 } } },
    12,
  );
  const shown: string[] = [];
  const shots = new Map<string, number>();
  let previous = get().phase;
  game.subscribe((s) => {
    if (previous === "spinner" && s.phase === "viser") {
      for (const w of s.round!.wheels) {
        shown.push(`${s.round!.id}:${w.playerId}:${w.outcome}`);
        for (const id of w.drinkers) shots.set(id, (shots.get(id) ?? 0) + 1);
      }
    }
    previous = s.phase;
    expect(clock.activeTimers).toBe(1);
  });
  send({ type: "START" });
  clock.run(4 * 3_600_000);
  const { history } = get();
  expect(history.entries.map((e) => `${e.roundId}:${e.playerId}:${e.outcome}`).reverse()).toEqual(shown);
  expect(history.spins).toBe(new Set(history.entries.map((e) => e.roundId)).size);
  expect(history.spins).toBeGreaterThan(150);
  expect(shotCounts(history)).toEqual(shots);
});
