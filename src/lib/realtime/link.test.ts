import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { RoomClient } from "./client";
import { guestTopic, newRoom, remoteTopic, type Room } from "./codes";
import type { HostSnapshot } from "./host";
import { parseGuestStatus, parseRemoteStatus } from "./protocol";
import { RoomServer } from "./server";
import { browserClock, type Channel, type ChannelStatus, type Transport } from "./types";

/** Nettverk i minnet. Hver enhet har sin egen kobling som kan brytes. */
class Hub {
  channels = new Set<{ topic: string; device: Device; message(m: unknown): void; status(s: ChannelStatus): void }>();
  log: { topic: string; msg: { type: string; [k: string]: unknown } }[] = [];
  /** Sant gjør at ingenting kommer fram, selv om begge tror de er tilkoblet. */
  lossy = false;
}

class Device implements Transport {
  online = true;
  constructor(private hub: Hub) {}
  open(topic: string): Channel {
    const { hub } = this;
    let open = true;
    const entry = { topic, device: this, message: (_: unknown) => {}, status: (_: ChannelStatus) => {} };
    hub.channels.add(entry);
    setTimeout(() => open && entry.status(this.online ? "tilkoblet" : "frakoblet"), 10);
    return {
      send: (msg) => {
        if (!open || !this.online) return;
        hub.log.push({ topic, msg: msg as { type: string } });
        if (hub.lossy) return;
        for (const other of hub.channels) {
          if (other !== entry && other.topic === topic && other.device.online) other.message(JSON.parse(JSON.stringify(msg)));
        }
      },
      onMessage: (fn) => void (entry.message = fn),
      onStatus: (fn) => void (entry.status = fn),
      close: () => {
        open = false;
        hub.channels.delete(entry);
      },
    };
  }
  set(online: boolean) {
    this.online = online;
    for (const c of [...this.hub.channels]) if (c.device === this) c.status(online ? "tilkoblet" : "frakoblet");
  }
}

let hub: Hub;
let tvDevice: Device;
let phone: Device;
let room: Room;
let tv: HostSnapshot;
let server: RoomServer;
const actions = {
  addGuest: vi.fn((name: string) => {
    tv = { ...tv, players: [...tv.players, { id: `p${tv.players.length}`, name, paused: false }] };
    return { ok: true };
  }),
  setPaused: vi.fn(), start: vi.fn(), stop: vi.fn(), spinNow: vi.fn(), setMuted: vi.fn(),
};
const startTv = () =>
  (server = new RoomServer({ transport: tvDevice, clock: browserClock, room, snapshot: () => tv, actions, onStatus: () => {} }));
const guest = (code = room.code) =>
  new RoomClient({ transport: phone, topic: guestTopic(code), parse: parseGuestStatus, clock: browserClock });
const remote = () =>
  new RoomClient({ transport: phone, topic: remoteTopic(room.key), parse: parseRemoteStatus, clock: browserClock });
const wait = (ms: number) => vi.advanceTimersByTimeAsync(ms);
const sent = (type: string) => hub.log.filter((l) => l.msg.type === type);

beforeEach(() => {
  vi.useFakeTimers();
  vi.clearAllMocks();
  hub = new Hub();
  tvDevice = new Device(hub);
  phone = new Device(hub);
  room = newRoom();
  tv = { phase: "stoppet", running: false, muted: false, players: [], themeId: "sommer", teamId: null };
  startTv();
});
afterEach(() => {
  server.close();
  vi.useRealTimers();
});

const joinAs = (client: RoomClient<never> | ReturnType<typeof guest>, name: string, reqId?: string) =>
  client.request((ids) => ({ type: "bli-med", ...ids, name }), { tries: 4, everyMs: 2_500, reqId });

describe("TV og mobil", () => {
  it("kobler til, blir med og får samme tema", async () => {
    await wait(20);
    const g = guest();
    expect(g.getView().link).toBe("kobler");
    await wait(350);
    expect(g.getView()).toMatchObject({ link: "tilkoblet", status: { themeId: "sommer", full: false } });
    expect(await joinAs(g, "Kari")).toEqual({ ok: true });
    g.close();
  });

  it("sier at rommet ikke finnes, og finner det når TV-en kommer", async () => {
    const g = guest("ZZZZZZ");
    await wait(5_000);
    expect(g.getView().link).toBe("kobler");
    await wait(2_000);
    expect(g.getView().link).toBe("ikke-funnet");
    server.close();
    room = { ...room, code: "ZZZZZZ" };
    startTv();
    await wait(50);
    expect(g.getView().link).toBe("tilkoblet");
    g.close();
  });

  it("melder fra om brudd og kobler til igjen", async () => {
    const g = guest();
    await wait(50);
    phone.set(false);
    expect(g.getView().link).toBe("mistet");
    phone.set(true);
    await wait(400);
    expect(g.getView().link).toBe("tilkoblet");
    g.close();
  });

  it("merker at TV-en er borte selv om nettet er oppe", async () => {
    const g = guest();
    await wait(400);
    tvDevice.set(false);
    await wait(25_000);
    expect(g.getView().link).toBe("tilkoblet");
    await wait(20_000);
    expect(g.getView().link).toBe("mistet");
    tvDevice.set(true);
    await wait(10);
    expect(g.getView().link).toBe("tilkoblet");
    g.close();
  });

  it("legger ikke til to personer når svaret blir borte", async () => {
    const g = guest();
    await wait(50);
    let result: unknown;
    void joinAs(g, "Kari", "sammeforsok").then((r) => (result = r));
    hub.lossy = true;
    await wait(11_000);
    expect(result).toEqual({ ok: true });

    void joinAs(g, "Ola", "nesteforsok").then((r) => (result = r));
    await wait(11_000);
    expect(result).toEqual({ ok: false, reason: "ikke svar" });
    hub.lossy = false;
    expect(await joinAs(g, "Ola", "nesteforsok")).toEqual({ ok: true });
    expect(tv.players.map((p) => p.name)).toEqual(["Kari", "Ola"]);
    g.close();
  });

  it("kjører ikke kommandoer fra før et brudd", async () => {
    const r = remote();
    await wait(50);
    hub.lossy = true;
    const at = r.tvNow()!;
    const result = r.request((ids) => ({ type: "kommando", ...ids, at, command: { name: "start" } }), {
      tries: 3, everyMs: 1_500, dropOnDisconnect: true,
    });
    phone.set(false);
    expect(await result).toEqual({ ok: false, reason: "ikke svar" });
    hub.lossy = false;
    phone.set(true);
    await wait(30_000);
    expect(actions.start).not.toHaveBeenCalled();
    r.close();
  });

  it("gir opp en kommando etter tre forsøk", async () => {
    const r = remote();
    await wait(50);
    hub.lossy = true;
    void r.request((ids) => ({ type: "kommando", ...ids, at: r.tvNow(), command: { name: "start" } }), { tries: 3, everyMs: 1_500 });
    await wait(60_000);
    expect(sent("kommando")).toHaveLength(3);
    r.close();
  });

  it("anslår TV-ens klokke når mobilens går feil", async () => {
    const wrong = { ...browserClock, now: () => Date.now() - 3_600_000 };
    const r = new RoomClient({ transport: phone, topic: remoteTopic(room.key), parse: parseRemoteStatus, clock: wrong });
    await wait(5_000);
    expect(Math.abs(r.tvNow()! - Date.now())).toBeLessThan(10);
    r.close();
  });

  it("sender status ved endring og hvert 15. sekund, men ikke tettere enn nødvendig", async () => {
    await wait(50);
    hub.log = [];
    await wait(45_500);
    expect(sent("status")).toHaveLength(6); // tre per kanal
    hub.log = [];
    for (let i = 0; i < 100; i++) {
      tv = { ...tv, running: i % 2 === 0, phase: "venter" };
      server.changed();
      await wait(10);
    }
    const remoteStatuses = sent("status").filter((l) => l.topic === remoteTopic(room.key));
    expect(remoteStatuses.length).toBeGreaterThan(1);
    expect(remoteStatuses.length).toBeLessThanOrEqual(5);
    await wait(400);
    expect(sent("status").filter((l) => l.topic === remoteTopic(room.key)).at(-1).msg).toMatchObject({ running: false, phase: "venter" });
    // Gjestekanalen røper ikke at noe skjer i spillet.
    expect(sent("status").filter((l) => l.topic === guestTopic(room.code))).toHaveLength(0);
  });

  it("sender aldri nøkkel eller navn fra deltakerlisten på gjestekanalen", async () => {
    tv = { ...tv, players: [{ id: "p0", name: "Hemmelig Navn", paused: false }] };
    const g = guest();
    const r = remote();
    await wait(50);
    await joinAs(g, "Kari");
    await wait(20_000);
    const text = JSON.stringify(hub.log.filter((l) => l.topic === guestTopic(room.code)));
    expect(text).not.toContain(room.key);
    expect(text).not.toContain("Hemmelig Navn");
    expect(r.getView().status!.players.map((p) => p.name)).toEqual(["Hemmelig Navn", "Kari"]);
    g.close();
    r.close();
  });

  it("legger ikke igjen timere eller kanaler", async () => {
    const g = guest();
    const r = remote();
    await wait(50);
    void joinAs(g, "Kari");
    for (let i = 0; i < 50; i++) g.wake();
    await wait(500);
    g.close();
    r.close();
    server.close();
    await wait(20);
    expect(vi.getTimerCount()).toBe(0);
    expect(hub.channels.size).toBe(0);
  });
});
