import { step } from "./engine";
import type { Clock, GameEvent, GameState, Rng } from "./types";

export interface RunnerOptions {
  clock: Clock;
  rng: Rng;
  newId: () => string;
  initial: GameState;
}

/** Holder tilstanden og eier den eneste timeren i spillet. */
export class GameRunner {
  private state: GameState;
  private timer: unknown = null;
  private listeners = new Set<(state: GameState) => void>();
  private destroyed = false;

  constructor(private options: RunnerOptions) {
    this.state = options.initial;
    this.plan();
  }

  getState = (): GameState => this.state;

  subscribe = (listener: (state: GameState) => void): (() => void) => {
    this.listeners.add(listener);
    return () => void this.listeners.delete(listener);
  };

  dispatch = (event: GameEvent): void => {
    if (this.destroyed) return;
    const { clock, rng, newId } = this.options;
    const previous = this.state;
    this.state = step(previous, event, { now: clock.now(), rng, newId });
    this.plan();
    if (this.state !== previous) this.listeners.forEach((listener) => listener(this.state));
  };

  destroy(): void {
    this.destroyed = true;
    this.clear();
    this.listeners.clear();
  }

  private clear() {
    if (this.timer !== null) this.options.clock.clearTimeout(this.timer);
    this.timer = null;
  }

  private plan() {
    this.clear();
    const { deadline } = this.state;
    if (deadline === null) return;
    const { clock } = this.options;
    this.timer = clock.setTimeout(() => {
      this.timer = null;
      this.dispatch({ type: "TICK" });
    }, Math.max(0, deadline - clock.now()));
  }
}
