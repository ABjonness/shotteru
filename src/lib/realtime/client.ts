import type { Clock } from "@/lib/game/types";
import { newRequestId } from "./codes";
import { LOST_AFTER, NOT_FOUND_AFTER, QUIET_AFTER } from "./limits";
import { parseReply, type Parser, type Reason } from "./protocol";
import type { Channel, Transport } from "./types";

export type LinkState =
  | "kobler" // har ikke hørt fra TV-en ennå
  | "tilkoblet"
  | "mistet" // hadde kontakt, men ikke nå
  | "ikke-funnet" // tjenesten svarer, men ingen TV i rommet
  | "uten-nett"; // når ikke tjenesten i det hele tatt

export interface RequestResult {
  ok: boolean;
  reason?: Reason | "ikke svar";
}

export interface RequestOptions {
  tries: number;
  everyMs: number;
  /** Samme id gjør et nytt forsøk ufarlig. */
  reqId?: string;
  /** Kommandoer skal dø med forbindelsen, ikke kjøres senere. */
  dropOnDisconnect?: boolean;
}

interface Pending {
  finish(result: RequestResult): void;
  dropOnDisconnect: boolean;
}

export interface ClientView<S> {
  link: LinkState;
  status: S | null;
}

const TICK = 500;
const PROBE = 3_500;
const REOPEN_EVERY = 45_000;

/** Mobilens side av en kanal. Holder rede på om TV-en er der, og kobler til igjen. */
export class RoomClient<S extends { type: "status"; at?: number }> {
  readonly id = newRequestId();
  private view: ClientView<S> = { link: "kobler", status: null };
  private listeners = new Set<() => void>();
  private channel: Channel | null = null;
  private pending = new Map<string, Pending>();
  private tickTimer: unknown = null;

  private connected = false;
  /** Siden når forbindelsen har hatt den tilstanden den har nå. */
  private since: number;
  private lastHello = -Infinity;
  private heardAt: number | null = null;
  private heardSinceConnect = false;
  private probeFrom: number | null = null;
  private openedAt = 0;
  private tvOffset: number | null = null;

  constructor(
    private readonly options: { transport: Transport; topic: string; parse: Parser<S>; clock: Clock },
  ) {
    this.since = this.now();
    this.openChannel();
    this.tick();
  }

  getView = () => this.view;

  subscribe = (fn: () => void) => {
    this.listeners.add(fn);
    return () => void this.listeners.delete(fn);
  };

  /** TV-ens klokke nå, eller null før TV-en har svart. */
  tvNow(): number | null {
    return this.tvOffset === null ? null : this.now() + this.tvOffset;
  }

  /** Sender til TV-en svarer, eller til forsøkene er brukt opp. */
  request(build: (ids: { from: string; reqId: string }) => object, options: RequestOptions): Promise<RequestResult> {
    const { tries, everyMs, reqId = newRequestId(), dropOnDisconnect = false } = options;
    if (this.pending.has(reqId)) return Promise.resolve({ ok: false, reason: "ikke svar" });
    const message = build({ from: this.id, reqId });
    return new Promise((resolve) => {
      let timer: unknown = null;
      let left = tries;
      const finish = (result: RequestResult) => {
        if (!this.pending.delete(reqId)) return;
        if (timer !== null) this.options.clock.clearTimeout(timer);
        resolve(result);
      };
      this.pending.set(reqId, { finish, dropOnDisconnect });
      const attempt = () => {
        timer = null;
        if (left-- <= 0 || (dropOnDisconnect && !this.connected)) return finish({ ok: false, reason: "ikke svar" });
        this.channel?.send(message);
        if (!this.pending.has(reqId)) return; // svaret kan ha kommet med én gang
        timer = this.options.clock.setTimeout(attempt, everyMs);
      };
      attempt();
    });
  }

  /** Kalles når siden blir synlig eller nettet er tilbake. */
  wake = () => {
    if (!this.channel) return;
    if (!this.connected) return this.openChannel();
    this.hello();
    this.probeFrom = this.now();
  };

  close() {
    if (this.tickTimer !== null) this.options.clock.clearTimeout(this.tickTimer);
    this.tickTimer = null;
    for (const p of [...this.pending.values()]) p.finish({ ok: false, reason: "ikke svar" });
    this.channel?.close();
    this.channel = null;
    this.listeners.clear();
  }

  private now() {
    return this.options.clock.now();
  }

  private openChannel() {
    this.channel?.close();
    if (this.connected) this.disconnected();
    this.openedAt = this.now();
    this.probeFrom = null;
    const channel = this.options.transport.open(this.options.topic);
    this.channel = channel;
    channel.onMessage((msg) => {
      if (this.channel === channel) this.receive(msg);
    });
    channel.onStatus((status) => {
      if (this.channel !== channel) return;
      if (status === "tilkoblet") {
        this.connected = true;
        this.since = this.now();
        this.heardSinceConnect = false;
        this.hello();
      } else if (this.connected) {
        this.disconnected();
      }
      this.update();
    });
  }

  private disconnected() {
    this.connected = false;
    this.since = this.now();
    this.heardSinceConnect = false;
    for (const p of [...this.pending.values()]) if (p.dropOnDisconnect) p.finish({ ok: false, reason: "ikke svar" });
  }

  private hello() {
    this.lastHello = this.now();
    this.channel?.send({ type: "hei", from: this.id });
  }

  private receive(raw: unknown) {
    const answer = parseReply(raw);
    if (answer) {
      if (answer.to !== this.id) return;
      const { ok, reason } = answer;
      this.pending.get(answer.reqId)?.finish(ok ? { ok } : { ok, reason: reason ?? "ukjent" });
      return;
    }
    const status = this.options.parse(raw);
    if (!status) return;
    this.heardAt = this.now();
    this.heardSinceConnect = true;
    if (status.at !== undefined) this.tvOffset = status.at - this.heardAt;
    this.update(status);
  }

  private tick = () => {
    const now = this.now();
    if (this.connected) {
      const quiet = now - (this.heardSinceConnect ? this.heardAt! : this.since);
      const searching = !this.heardSinceConnect;
      if ((searching || quiet > QUIET_AFTER) && now - this.lastHello >= (searching && quiet < NOT_FOUND_AFTER ? 1_500 : 4_000)) {
        this.hello();
      }
      // Etter dvale kan koblingen være død uten at nettleseren har merket det.
      const probeFailed =
        this.probeFrom !== null && now - this.probeFrom > PROBE && (this.heardAt === null || this.heardAt < this.probeFrom);
      const longLost = this.heardAt !== null && quiet > LOST_AFTER && now - this.openedAt > REOPEN_EVERY;
      if (probeFailed || longLost) this.openChannel();
      else if (this.probeFrom !== null && now - this.probeFrom > PROBE) this.probeFrom = null;
    }
    this.update();
    this.tickTimer = this.options.clock.setTimeout(this.tick, TICK);
  };

  private link(): LinkState {
    const now = this.now();
    if (this.connected && this.heardSinceConnect) return now - this.heardAt! > LOST_AFTER ? "mistet" : "tilkoblet";
    if (this.heardAt !== null) return "mistet";
    if (now - this.since < NOT_FOUND_AFTER) return this.view.link === "uten-nett" && !this.connected ? "uten-nett" : "kobler";
    return this.connected ? "ikke-funnet" : "uten-nett";
  }

  private update(status: S | null = this.view.status) {
    const link = this.link();
    if (link === this.view.link && status === this.view.status) return;
    this.view = { link, status };
    for (const fn of [...this.listeners]) fn();
  }
}
