import { useSyncExternalStore } from "react";
import * as sounds from "@/lib/sounds";

interface SoundSettings {
  volume: number;
  muted: boolean;
}

const KEY = "shotterud-sound";
const DEFAULT: SoundSettings = { volume: 0.8, muted: false };

function read(): SoundSettings {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null");
    const volume = saved?.volume;
    return {
      volume: typeof volume === "number" && volume >= 0 && volume <= 1 ? volume : DEFAULT.volume,
      muted: saved?.muted === true,
    };
  } catch {
    return DEFAULT;
  }
}

// Felles for hele appen, slik at knappen, innstillingene og fjernkontrollen viser det samme.
let state = read();
const listeners = new Set<() => void>();

function apply() {
  sounds.setVolume(state.volume);
  sounds.setMuted(state.muted);
}
apply();

function update(next: Partial<SoundSettings>) {
  state = { ...state, ...next };
  apply();
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Full eller sperret lagring: valget gjelder til siden lukkes.
  }
  listeners.forEach((fn) => fn());
}

const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => void listeners.delete(fn);
};

const setVolume = (volume: number) => {
  if (Number.isFinite(volume)) update({ volume: Math.min(1, Math.max(0, volume)) });
};
const setMuted = (muted: boolean) => update({ muted });
const toggleMuted = () => update({ muted: !state.muted });

export function useSound() {
  const { volume, muted } = useSyncExternalStore(subscribe, () => state);
  return { volume, muted, setVolume, setMuted, toggleMuted };
}
