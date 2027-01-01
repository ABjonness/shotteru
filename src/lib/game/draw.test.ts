import { describe, expect, it } from "vitest";
import { createState, step } from "./engine";
import { DEFAULT_SETTINGS, mergeSettings } from "./settings";
import { slotCandidate, TARGET_SLOT } from "./strip";
import { counter, makePlayers, seededRng } from "./testUtils";
import type { GameSettings, GameState, HistoryEntry, OutcomeId, Player } from "./types";

const NOW = 1_800_000_000_000;

function setup(players: Player[], patch: Partial<GameSettings> = {}, seed = 1) {
  const ctx = { now: NOW, rng: seededRng(seed), newId: counter() };
  const state = createState({ players, settings: mergeSettings(DEFAULT_SETTINGS, patch) });
  return { ctx, state, draw: (from: GameState = state) => step(from, { type: "SPIN_NOW" }, ctx) };
}

const on = (...ids: OutcomeId[]) =>
  Object.fromEntries(
    (["shot", "del", "vann", "slipp", "alle"] as const).map((id) => [id, { on: ids.includes(id), weight: 1 }]),
  ) as GameSettings["outcomes"];

const hit = (playerId: string, at: number, drinkers = [playerId]): HistoryEntry => ({
  id: `h-${playerId}-${at}`, roundId: `r-${at}`, at, playerId, name: playerId, outcome: "shot", drinkers,
});

describe("trekning og stripe", () => {
  it("viser vinneren på målplassen for 1 til 60 deltakere, uten dubletter og uten hull", () => {
    for (let count = 1; count <= 60; count++) {
      const { draw, state } = setup(makePlayers(count), {}, count);
      const wheelCounts = new Set<number>();
      for (let i = 0; i < 200; i++) {
        const round = draw().round!;
        const { candidates, wheels } = round;
        wheelCounts.add(wheels.length);
        expect(candidates).toHaveLength(count);
        expect(new Set(wheels.map((w) => w.playerId)).size).toBe(wheels.length);
        for (const wheel of wheels) {
          const at = (slot: number) => slotCandidate(slot, count, TARGET_SLOT, wheel.candidateIndex);
          const shown = candidates[at(TARGET_SLOT)];
          const player = state.players.find((p) => p.id === wheel.playerId)!;
          if (shown.id !== player.id || shown.name !== player.name || wheel.name !== player.name) {
            expect.fail(`${count} deltakere: hjulet viser ${shown.name}, vinneren er ${wheel.name}`);
          }
          // Naboene følger listen i rekkefølge, uten hull.
          for (let slot = TARGET_SLOT - 5; slot <= TARGET_SLOT + 5; slot++) {
            if (!candidates[at(slot)] || at(slot + 1) !== (at(slot) + 1) % count) expect.fail(`${count} deltakere: hull på plass ${slot}`);
          }
        }
      }
      expect([...wheelCounts].sort()).toEqual([1, 2, 3].slice(0, count));
    }
  });

  it("regner riktig også for plasser under null", () => {
    expect([-3, -2, -1, 0, 1].map((slot) => slotCandidate(slot, 3, 0, 1))).toEqual([1, 2, 0, 1, 2]);
  });

  it("trekker alle like ofte og følger vektene", () => {
    const outcomes = on("shot", "del", "vann", "slipp", "alle");
    outcomes.shot.weight = 5;
    outcomes.del.weight = 3;
    const { draw } = setup(makePlayers(5), { maxWheels: 1, outcomes }, 42);
    const n = 22_000;
    const people: Record<string, number> = {};
    const results: Record<string, number> = {};
    for (let i = 0; i < n; i++) {
      const [wheel] = draw().round!.wheels;
      people[wheel.playerId] = (people[wheel.playerId] ?? 0) + 1;
      results[wheel.outcome] = (results[wheel.outcome] ?? 0) + 1;
    }
    // Fire standardavvik.
    const near = (actual: number, p: number) =>
      expect(Math.abs(actual - n * p)).toBeLessThan(4 * Math.sqrt(n * p * (1 - p)));
    for (let i = 0; i < 5; i++) near(people[`p${i}`], 1 / 5);
    near(results.shot, 5 / 11);
    near(results.del, 3 / 11);
    for (const id of ["vann", "slipp", "alle"]) near(results[id], 1 / 11);
  });

  it("gir bare «ta en shot» som standard, og når alt er slått av", () => {
    for (const patch of [{}, { outcomes: on() }]) {
      const { draw } = setup(makePlayers(4), patch);
      for (let i = 0; i < 100; i++) {
        for (const w of draw().round!.wheels) expect([w.outcome, w.drinkers]).toEqual(["shot", [w.playerId]]);
      }
    }
  });

  it("gir ikke shots for del ut, vann og slipper unna", () => {
    const { draw } = setup(makePlayers(4), { outcomes: on("del", "vann", "slipp") });
    for (let i = 0; i < 100; i++) for (const w of draw().round!.wheels) expect(w.drinkers).toEqual([]);
  });

  it("lar alle aktive drikke på «alle drikker», men ikke dem som er på pause", () => {
    const players = makePlayers(4).map((p, i) => ({ ...p, paused: i === 2 }));
    const [wheel] = setup(players, { maxWheels: 1, outcomes: on("alle") }).draw().round!.wheels;
    expect(wheel.drinkers).toEqual(["p0", "p1", "p3"]);
  });
});

describe("grenser", () => {
  it("maxShots holder gjennom hele kvelden, også med «alle drikker»", () => {
    for (let seed = 0; seed < 50; seed++) {
      const { ctx, draw } = setup(makePlayers(6), { maxShots: 3, outcomes: on("shot", "alle") }, seed);
      let state = draw();
      for (let i = 0; i < 40; i++) {
        for (let ticks = 0; ticks < 2 && state.phase !== "stoppet"; ticks++) {
          ctx.now = state.deadline!;
          state = step(state, { type: "TICK" }, ctx);
        }
        expect(state.phase).toBe("stoppet");
        for (const p of state.players) {
          const shots = state.history.entries.flatMap((e) => e.drinkers).filter((id) => id === p.id).length;
          expect(shots).toBeLessThanOrEqual(3);
        }
        state = draw(state);
      }
      expect(state.round!.wheels).toEqual([]);
    }
  });

  it("minGap sperrer den som nettopp ble trukket, men ikke dem som drakk med alle", () => {
    const { draw, state, ctx } = setup(makePlayers(3), { minGap: 60, maxWheels: 1 });
    const recent = { ...state, history: { ...state.history, entries: [hit("p1", NOW - 59_999, ["p0", "p1", "p2"])] } };
    expect(draw(recent).round!.candidates.map((c) => c.id)).toEqual(["p0", "p2"]);
    ctx.now += 1;
    expect(draw(recent).round!.candidates).toHaveLength(3);
  });

  it("minGap sperrer ikke når treffet ligger fram i tid", () => {
    const { draw, state } = setup(makePlayers(1), { minGap: 60 });
    expect(draw({ ...state, history: { ...state.history, entries: [hit("p0", NOW + 9e6)] } }).round!.wheels).toHaveLength(1);
  });

  it("bruker aldri flere hjul enn det er personer å trekke", () => {
    const players = makePlayers(4).map((p, i) => ({ ...p, paused: i > 1 }));
    const { draw } = setup(players);
    for (let i = 0; i < 100; i++) {
      const { wheels } = draw().round!;
      expect(wheels.length).toBeLessThanOrEqual(2);
      for (const w of wheels) expect(["p0", "p1"]).toContain(w.playerId);
    }
  });
});
