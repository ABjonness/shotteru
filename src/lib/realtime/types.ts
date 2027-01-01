import type { Clock } from "@/lib/game/types";

export type ChannelStatus = "tilkoblet" | "frakoblet";

/** En kanal der alle som kjenner emnet, hører det de andre sender. Egne meldinger kommer ikke tilbake. */
export interface Channel {
  /** Forkastes stille når kanalen er frakoblet. Ingenting legges i kø. */
  send(msg: unknown): void;
  onMessage(fn: (msg: unknown) => void): void;
  onStatus(fn: (status: ChannelStatus) => void): void;
  close(): void;
}

export interface Transport {
  open(topic: string): Channel;
}

export const browserClock: Clock = {
  now: () => Date.now(),
  setTimeout: (fn, ms) => window.setTimeout(fn, ms),
  clearTimeout: (handle) => window.clearTimeout(handle as number),
};
