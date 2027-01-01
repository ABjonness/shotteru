// Hjelp for testene av mobilsidene: en TV som styres fra testen, og en falsk Supabase Realtime.
import { expect, type BrowserContext, type Page, type WebSocketRoute } from "@playwright/test";
import { guestTopic, remoteTopic, type Room } from "../src/lib/realtime/codes";
import { RoomHost, type HostActions, type HostAnswer, type HostSnapshot } from "../src/lib/realtime/host";

export const ROOM: Room = { code: "TEST23", key: "abcdefghijklmnopqrstuvwx" };
export const MOBILE = { width: 390, height: 844 };

const isLocal = (url: URL) => ["localhost", "127.0.0.1"].includes(url.hostname) || ["data:", "blob:", "about:"].includes(url.protocol);

/** Stenger alt utenfor maskinen, og samler feil i sidene. */
export async function closeNetwork(context: BrowserContext) {
  const log = { errors: [] as string[], requests: [] as string[] };
  await context.route((url) => !isLocal(url), (route) => {
    log.requests.push(route.request().url());
    return route.abort("blockedbyclient");
  });
  await context.routeWebSocket((url) => !isLocal(url), (ws) => {
    log.requests.push(ws.url());
  });
  context.on("weberror", (e) => log.errors.push(e.error().message));
  context.on("console", (m) => {
    if (m.type() !== "error" && m.type() !== "warning") return;
    if (/Failed to load resource|React Router Future Flag/.test(m.text())) return;
    log.errors.push(m.text());
  });
  return log;
}

export const useLocalTransport = (context: BrowserContext) =>
  context.addInitScript(() => {
    // Nye faner starter på about:blank, der lagring ikke er lov.
    if (location.protocol.startsWith("http")) localStorage.setItem("shotterud-transport", "lokal");
  });

/** En TV uten skjerm, med de samme reglene som appen (RoomHost). */
export class FakeTv {
  state: HostSnapshot = { phase: "stoppet", running: false, muted: false, players: [], themeId: "sommer", teamId: null };
  received: { topic: string; msg: unknown }[] = [];
  /** Sant når TV-en ikke skal svare. */
  silent = false;
  send: (topic: string, msg: unknown) => void | Promise<void> = () => {};
  private host: RoomHost;

  constructor(readonly room: Room = ROOM) {
    const actions: HostActions = {
      addGuest: (name) => {
        this.set({ players: [...this.state.players, { id: `p${this.state.players.length}`, name, paused: false }] });
        return { ok: true };
      },
      setPaused: (id, paused) => this.set({ players: this.state.players.map((p) => (p.id === id ? { ...p, paused } : p)) }),
      start: () => this.set({ running: true, phase: "venter" }),
      stop: () => this.set({ running: false, phase: "stoppet" }),
      spinNow: () => this.set({ phase: "spinner" }),
      setMuted: (muted) => this.set({ muted }),
    };
    this.host = new RoomHost({ now: Date.now, snapshot: () => this.state, actions });
  }

  names = () => this.state.players.map((p) => p.name);

  set(part: Partial<HostSnapshot>) {
    this.state = { ...this.state, ...part };
    this.sendStatus();
  }

  setNames(names: string[]) {
    this.set({ players: names.map((name, i) => ({ id: `p${i}`, name, paused: false })) });
  }

  sendStatus() {
    if (this.silent) return;
    void this.send(guestTopic(this.room.code), this.host.guestStatus());
    void this.send(remoteTopic(this.room.key), this.host.remoteStatus());
  }

  receive = (topic: string, msg: unknown) => {
    this.received.push({ topic, msg });
    if (this.silent) return;
    let answer: HostAnswer = {};
    if (topic === guestTopic(this.room.code)) answer = this.host.guest(msg);
    if (topic === remoteTopic(this.room.key)) answer = this.host.remote(msg);
    if (answer.reply) void this.send(topic, answer.reply);
    if (answer.wantsStatus) this.sendStatus();
  };

  /** Kobler TV-en til den lokale transporten gjennom et eget vindu. */
  async openLocal(context: BrowserContext) {
    const page = await context.newPage();
    await page.goto("/robots.txt");
    await page.exposeFunction("tilTv", this.receive);
    const topics = [guestTopic(this.room.code), remoteTopic(this.room.key)];
    await page.evaluate((topics) => {
      const w = window as unknown as { tilTv(topic: string, msg: unknown): void; kanaler: Record<string, BroadcastChannel> };
      w.kanaler = {};
      for (const topic of topics) {
        w.kanaler[topic] = new BroadcastChannel(`shotteru:${topic}`);
        w.kanaler[topic].onmessage = (e) => w.tilTv(topic, e.data);
      }
    }, topics);
    this.send = (topic, msg) =>
      page.evaluate(
        ([topic, msg]) => (window as unknown as { kanaler: Record<string, BroadcastChannel> }).kanaler[topic as string].postMessage(msg),
        [topic, msg] as const,
      ).catch(() => {});
    return page;
  }
}

// ---------- Falsk Supabase Realtime ----------

const EVENT = "m";

/** Binær ramme fra klienten (type 3): lengder, deretter join_ref, ref, emne, hendelse, metadata og innhold. */
function decodePush(data: Buffer) {
  const [kind, joinRef, ref, topic, event, meta] = data;
  if (kind !== 3) throw new Error(`Ukjent ramme ${kind}`);
  let at = 7;
  const take = (size: number) => data.subarray(at, (at += size)).toString("utf8");
  take(joinRef);
  take(ref);
  const result = { topic: take(topic), event: take(event) };
  take(meta);
  return { ...result, payload: JSON.parse(data.subarray(at).toString("utf8")) };
}

/** Binær ramme til klienten (type 4). */
function encodeBroadcast(topic: string, payload: unknown) {
  const [t, e] = [Buffer.from(topic), Buffer.from(EVENT)];
  return Buffer.concat([Buffer.from([4, t.length, e.length, 0, 1]), t, e, Buffer.from(JSON.stringify(payload))]);
}

/** Snakker Phoenix-protokollen slik Supabase gjør, så den ekte klienten prøves uten nett. */
export class FakeRealtime {
  mode: "oppe" | "nede" | "avviser" = "oppe";
  connections = 0;
  joins: string[] = [];
  private sockets = new Map<WebSocketRoute, Set<string>>();
  onMessage: (topic: string, msg: unknown) => void = () => {};

  async install(context: BrowserContext) {
    await context.routeWebSocket(/supabase\.co\/realtime\/v1\/websocket/, (ws) => {
      this.connections++;
      if (this.mode === "nede") return void ws.close({ code: 1011 });
      const topics = new Set<string>();
      this.sockets.set(ws, topics);
      ws.onClose(() => void this.sockets.delete(ws));
      ws.onMessage((data) => this.handle(ws, topics, data));
    });
  }

  attach(tv: FakeTv) {
    this.onMessage = tv.receive;
    tv.send = (topic, msg) => this.broadcast(`realtime:${topic}`, msg);
  }

  /** Bryter alle koblinger, slik et nettbrudd gjør. */
  async drop() {
    for (const ws of [...this.sockets.keys()]) await ws.close({ code: 1011 });
    this.sockets.clear();
  }

  broadcast(topic: string, payload: unknown, except?: WebSocketRoute) {
    for (const [ws, topics] of this.sockets) if (ws !== except && topics.has(topic)) ws.send(encodeBroadcast(topic, payload));
  }

  private handle(ws: WebSocketRoute, topics: Set<string>, data: string | Buffer) {
    if (typeof data !== "string") {
      const { topic, event, payload } = decodePush(data);
      if (event !== EVENT || !topics.has(topic)) return;
      this.broadcast(topic, payload, ws);
      this.onMessage(topic.replace(/^realtime:/, ""), payload);
      return;
    }
    const [joinRef, ref, topic, event] = JSON.parse(data) as [string, string, string, string];
    const answer = (status: string, response: object = {}) =>
      ws.send(JSON.stringify([joinRef, ref, topic, "phx_reply", { status, response }]));
    if (event === "phx_join") {
      this.joins.push(topic);
      if (this.mode === "avviser") return answer("error", { reason: "ChannelRateLimitReached" });
      topics.add(topic);
      answer("ok", { postgres_changes: [] });
    } else if (event === "phx_leave") {
      topics.delete(topic);
      answer("ok");
      ws.send(JSON.stringify([joinRef, ref, topic, "phx_close", {}]));
    } else if (event === "heartbeat") {
      answer("ok");
    }
  }
}

// ---------- Felles krav til mobilsidene ----------

/** Trykkflater, skriftstørrelse i felt og rulling sidelengs. */
export async function expectMobileFriendly(page: Page) {
  const problems = await page.evaluate(() => {
    const found: string[] = [];
    if (document.documentElement.scrollWidth > window.innerWidth) found.push(`ruller sidelengs: ${document.documentElement.scrollWidth}`);
    for (const el of document.querySelectorAll<HTMLElement>("button, a[href], input, textarea, select")) {
      if (el instanceof HTMLInputElement && el.type === "radio") continue;
      const r = el.getBoundingClientRect();
      if (!r.width) continue;
      const name = el.getAttribute("aria-label") ?? el.textContent ?? el.id;
      if (r.height < 44 || r.width < 44) found.push(`for liten: ${name} ${r.width}x${r.height}`);
      if (r.left < 0 || r.right > window.innerWidth) found.push(`utenfor skjermen: ${name}`);
      if (/^(INPUT|TEXTAREA)$/.test(el.tagName)) {
        if (parseFloat(getComputedStyle(el).fontSize) < 16) found.push(`for liten skrift: ${name}`);
        if (!(el as HTMLInputElement).labels?.length && !el.getAttribute("aria-label")) found.push(`mangler etikett: ${el.id}`);
      }
    }
    return found;
  });
  expect(problems).toEqual([]);
}
