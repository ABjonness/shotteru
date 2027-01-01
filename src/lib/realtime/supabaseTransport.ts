import type { RealtimeChannel, SupabaseClient } from "@supabase/supabase-js";
import type { Clock } from "@/lib/game/types";
import { browserClock, type Channel, type ChannelStatus, type Transport } from "./types";

const EVENT = "m";
/** En kobling må vare så lenge før neste brudd regnes som et nytt og pausen starter kort igjen. */
const STABLE = 10_000;
const LEAVE_TIMEOUT = 1_500;

type Client = Pick<SupabaseClient, "channel" | "realtime">;

interface Options {
  /** Kaster eller avviser når klienten ikke kan lages, for eksempel uten miljøvariabler. */
  load?: () => Promise<Client>;
  clock?: Clock;
  /** Pauser mellom forsøk i ms. Den siste gjentas. */
  delays?: number[];
}

interface Handle {
  topic: string;
  live: RealtimeChannel | null;
  status: ChannelStatus;
  connectedAt: number;
  message(msg: unknown): void;
  setStatus(status: ChannelStatus): void;
}

/**
 * Supabase Realtime broadcast. Bibliotekets egne nye forsøk hvert tiende sekund ville fylt konsollen
 * med feil en hel kveld. Derfor stenges koblingen helt ved feil, og nye forsøk styres her.
 */
export class SupabaseTransport implements Transport {
  private handles = new Set<Handle>();
  private leaving: RealtimeChannel[] = [];
  private client: Client | null = null;
  private queue: Promise<void> = Promise.resolve();
  private timer: unknown = null;
  private attempt = 0;
  private readonly load: () => Promise<Client>;
  private readonly clock: Clock;
  private readonly delays: number[];

  constructor(options: Options = {}) {
    this.load = options.load ?? (async () => (await import("@/integrations/supabase/client")).supabase);
    this.clock = options.clock ?? browserClock;
    this.delays = options.delays ?? [1_000, 2_000, 5_000, 10_000, 20_000, 30_000, 60_000, 120_000];
  }

  open(topic: string): Channel {
    let statusFn: (status: ChannelStatus) => void = () => {};
    const handle: Handle = {
      topic,
      live: null,
      status: "frakoblet",
      connectedAt: 0,
      message: () => {},
      setStatus: (status) => {
        if (handle.status === status) return;
        handle.status = status;
        if (this.handles.has(handle)) statusFn(status);
      },
    };
    if (this.handles.size === 0) {
      window.addEventListener("online", this.retryNow);
      window.addEventListener("offline", this.goneOffline);
    }
    this.handles.add(handle);
    this.retryNow();

    return {
      send: (msg) => {
        // Er kanalen ikke klar, ville biblioteket sendt over HTTP i stedet. Da kunne meldingen kommet sent.
        if (handle.status !== "tilkoblet" || handle.live?.state !== "joined") return;
        if (!this.client?.realtime.isConnected()) return;
        void handle.live.send({ type: "broadcast", event: EVENT, payload: msg }).catch(() => {});
      },
      onMessage: (fn) => void (handle.message = fn),
      onStatus: (fn) => void (statusFn = fn),
      close: () => {
        if (!this.handles.delete(handle)) return;
        this.release(handle);
        if (this.handles.size === 0) {
          window.removeEventListener("online", this.retryNow);
          window.removeEventListener("offline", this.goneOffline);
          this.clearTimer();
        }
        this.enqueue(() => this.cleanUp());
      },
    };
  }

  private retryNow = () => {
    this.attempt = 0;
    this.clearTimer();
    this.enqueue(() => this.connectAll());
  };

  private goneOffline = () => {
    for (const handle of this.handles) if (handle.live) this.fail(handle);
  };

  /** Oppgavene kjøres etter tur, ellers kunne en gammel kanal stengt en ny med samme emne. */
  private enqueue(task: () => Promise<void>) {
    this.queue = this.queue.then(task).catch(() => {});
  }

  private release(handle: Handle) {
    if (handle.live) this.leaving.push(handle.live);
    handle.live = null;
    handle.setStatus("frakoblet");
  }

  private fail(handle: Handle) {
    if (handle.status === "tilkoblet" && this.clock.now() - handle.connectedAt > STABLE) this.attempt = 0;
    this.release(handle);
    this.enqueue(() => this.cleanUp());
    this.schedule();
  }

  private schedule() {
    if (this.timer !== null || this.handles.size === 0) return;
    const delay = this.delays[Math.min(this.attempt++, this.delays.length - 1)];
    // Litt spredning, så ikke alle mobilene kobler til i samme øyeblikk.
    this.timer = this.clock.setTimeout(() => {
      this.timer = null;
      this.enqueue(() => this.connectAll());
    }, delay * (0.8 + Math.random() * 0.4));
  }

  private clearTimer() {
    if (this.timer !== null) this.clock.clearTimeout(this.timer);
    this.timer = null;
  }

  private async cleanUp() {
    for (const channel of this.leaving.splice(0)) {
      await channel.unsubscribe(LEAVE_TIMEOUT).catch(() => {});
      channel.teardown();
    }
    const realtime = this.client?.realtime;
    if (realtime && ![...this.handles].some((h) => h.live)) {
      await realtime.disconnect();
      for (let i = 0; i < 20 && realtime.isDisconnecting(); i++) {
        await new Promise((done) => setTimeout(done, 100));
      }
    }
  }

  private async connectAll() {
    await this.cleanUp();
    if (![...this.handles].some((h) => !h.live)) return;
    try {
      this.client ??= await this.load();
    } catch {
      this.schedule();
      return;
    }
    for (const handle of this.handles) if (!handle.live) this.connect(handle, this.client);
  }

  private connect(handle: Handle, client: Client) {
    try {
      const channel = client.channel(handle.topic, { config: { broadcast: { self: false, ack: false } } });
      handle.live = channel;
      channel.on("broadcast", { event: EVENT }, ({ payload }) => {
        if (handle.live === channel && this.handles.has(handle)) handle.message(payload);
      });
      channel.subscribe((status) => {
        if (handle.live !== channel) return;
        if (status === "SUBSCRIBED") {
          handle.connectedAt = this.clock.now();
          handle.setStatus("tilkoblet");
        } else {
          this.fail(handle);
        }
      });
    } catch {
      this.fail(handle);
    }
  }
}
