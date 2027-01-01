// Hjelpere for testene. Brukes ikke av appen.
import type { Clock, Goal, Player, Rng } from "./types";

/** Forutsigbar tilfeldighet (mulberry32). */
export function seededRng(seed: number): Rng {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function counter(prefix = "id"): () => string {
  let n = 0;
  return () => `${prefix}${++n}`;
}

/** Klokke der timere følger sin egen tid, slik at veggklokken kan stilles uten at de flytter seg. */
export class FakeClock implements Clock {
  private elapsed = 0;
  private wall: number;
  private nextId = 1;
  private timers = new Map<number, { at: number; fn: () => void }>();

  constructor(start = 1_800_000_000_000) {
    this.wall = start;
  }

  now = () => this.wall + this.elapsed;
  setTimeout = (fn: () => void, ms: number) => {
    this.timers.set(this.nextId, { at: this.elapsed + ms, fn });
    return this.nextId++;
  };
  clearTimeout = (handle: unknown) => void this.timers.delete(handle as number);

  get activeTimers() {
    return this.timers.size;
  }

  /** Stiller veggklokken. */
  adjust(ms: number) {
    this.wall += ms;
  }

  /** Tiden går, men ingen timere får kjøre (skjult fane). */
  freeze(ms: number) {
    this.elapsed += ms;
  }

  /** Kjører timere i rekkefølge fram til målet. Hver timer kan bli forsinket. */
  run(ms: number, late: () => number = () => 0) {
    const target = this.elapsed + ms;
    for (;;) {
      const next = [...this.timers].sort((a, b) => a[1].at - b[1].at)[0];
      if (!next || next[1].at > target) break;
      this.timers.delete(next[0]);
      this.elapsed = Math.max(this.elapsed, next[1].at + late());
      next[1].fn();
    }
    this.elapsed = Math.max(this.elapsed, target);
  }
}

export const makePlayers = (count: number): Player[] =>
  Array.from({ length: count }, (_, i) => ({ id: `p${i}`, name: `Deltaker ${i + 1}`, paused: false }));

export const makeGoal = (id: string): Goal => ({
  id, matchId: 1, team: "Blåbyen", homeTeam: "Blåbyen", awayTeam: "Rødvik",
  homeScore: 1, awayScore: 0, player: null, minute: null,
});
