import { beforeEach, describe, expect, it, vi } from "vitest";
import { COMMAND_TTL, RoomHost, type AddGuestResult, type HostSnapshot } from "./host";
import { newRequestId } from "./codes";
import { RateLimiter } from "./rateLimiter";
import { cleanName } from "./text";

let now: number;
let tv: HostSnapshot;
let host: RoomHost;
const actions = {
  addGuest: vi.fn((name: string): AddGuestResult => {
    tv.players = [...tv.players, { id: `p${tv.players.length}`, name, paused: false }];
    return { ok: true };
  }),
  setPaused: vi.fn(),
  start: vi.fn(),
  stop: vi.fn(),
  spinNow: vi.fn(),
  setMuted: vi.fn(),
};
const controls = () => [actions.setPaused, actions.start, actions.stop, actions.spinNow, actions.setMuted];

beforeEach(() => {
  vi.clearAllMocks();
  now = 1_000_000;
  tv = { phase: "stoppet", running: false, muted: false, players: [], themeId: "jul", teamId: null };
  host = new RoomHost({ now: () => now, snapshot: () => tv, actions });
});

const join = (name: unknown, from = newRequestId(), reqId = newRequestId()) =>
  host.guest({ type: "bli-med", from, reqId, name });
const command = (command: unknown, extra: object = {}) =>
  host.remote({ type: "kommando", from: "fjernkontroll", reqId: newRequestId(), at: now, command, ...extra });
const names = () => tv.players.map((p) => p.name);
const fill = (count: number) => {
  tv.players = Array.from({ length: count }, (_, i) => ({ id: `p${i}`, name: `Person ${i}`, paused: false }));
};

describe("gjester", () => {
  it("legger til et vanlig navn og svarer avsenderen", () => {
    const { reply } = join("  Åse   Marie ", "avsender1", "foresporsel1");
    expect(reply).toEqual({ type: "svar", to: "avsender1", reqId: "foresporsel1", ok: true });
    expect(names()).toEqual(["Åse Marie"]);
  });

  it("gir samme svar på gjentatte forsøk, og bare én person", () => {
    const first = join("Kari", "avsender1", "foresporsel1").reply;
    for (let i = 0; i < 20; i++) expect(join("Kari", "avsender1", "foresporsel1").reply).toBe(first);
    expect(names()).toEqual(["Kari"]);
    // En annen avsender med samme id får ikke svaret til den første.
    expect(join("Kari", "avsender2", "foresporsel1").reply).toMatchObject({ ok: false, reason: "duplikat" });
  });

  it("avviser like navn, for lange navn og tomme navn", () => {
    join("Kari");
    expect(join("KARI ").reply.reason).toBe("duplikat");
    expect(join("Ka\u200Bri").reply.reason).toBe("duplikat");
    expect(join("a".repeat(31)).reply.reason).toBe("for langt");
    expect(join("🎉".repeat(30)).reply.ok).toBe(true);
    for (const empty of ["", "   ", "\u200B\u200B", "\u3164", "\u2800", "\u0000", ",", "\u0301"]) {
      expect(join(empty).reply.reason, JSON.stringify(empty)).toBe("tomt");
    }
    expect(names()).toHaveLength(2);
  });

  it("stopper ved 60 deltakere", () => {
    fill(59);
    expect(join("Nummer seksti").reply.ok).toBe(true);
    expect(join("For sen").reply).toMatchObject({ ok: false, reason: "fullt" });
    expect(host.guestStatus().full).toBe(true);
    expect(tv.players).toHaveLength(60);
  });

  it("lar spillet ha siste ord, og tåler at det kaster", () => {
    actions.addGuest.mockReturnValueOnce({ ok: false, reason: "duplikat" });
    expect(join("Kari").reply.reason).toBe("duplikat");
    actions.addGuest.mockReturnValueOnce({ ok: false, reason: "noe nytt" });
    expect(join("Kari").reply.reason).toBe("ukjent");
    actions.addGuest.mockImplementationOnce(() => {
      throw new Error("feil");
    });
    expect(join("Kari").reply.reason).toBe("ukjent");
  });

  it("kan aldri legge til flere navn i én melding", () => {
    join("Kari, Ola\nPer\u2028Pål");
    expect(names()).toEqual(["Kari Ola Per Pål"]);
  });

  it("lar skript stå som ren tekst", () => {
    join("<img src=x onerror=alert(1)>");
    expect(names()).toEqual(["<img src=x onerror=alert(1)>"]);
  });

  it("forkaster alt som ikke følger skjemaet", () => {
    const ok = { type: "bli-med", from: "avsender1", reqId: "foresporsel1", name: "Kari" };
    const bad: unknown[] = [
      null, undefined, 7, "hei", [], {}, [ok], { type: "ukjent" }, { ...ok, type: "status" },
      { ...ok, name: 7 }, { ...ok, name: { toString: "x" } }, { ...ok, name: "a".repeat(1001) }, { ...ok, name: undefined },
      { ...ok, from: "" }, { ...ok, from: "a".repeat(41) }, { ...ok, reqId: "<script>" }, { ...ok, reqId: undefined },
      { ...ok, ekstra: 1 }, { type: "hei" }, { type: "hei", from: 1 },
    ];
    for (const msg of bad) expect(host.guest(msg)).toEqual({});
    expect(actions.addGuest).not.toHaveBeenCalled();
  });

  it("kan ikke styre spillet via gjestekanalen", () => {
    tv.phase = "venter";
    fill(3);
    for (const name of ["start", "stopp", "spinn"]) {
      const msg = { type: "kommando", from: "avsender1", reqId: newRequestId(), at: now, command: { name } };
      expect(host.guest(msg)).toEqual({});
      expect(host.guest({ ...msg, type: "bli-med", name: "Kari" })).toEqual({});
    }
    for (const control of controls()) expect(control).not.toHaveBeenCalled();
    expect(names()).toHaveLength(3);
  });

  it("får aldri se deltakerlisten", () => {
    fill(5);
    expect(host.guest({ type: "hei", from: "avsender1" })).toEqual({ wantsStatus: true });
    expect(host.guestStatus()).toEqual({ type: "status", full: false, themeId: "jul", teamId: null });
  });
});

describe("hyppighet", () => {
  it("tar imot 20 gjester i løpet av et minutt, også når alle prøver flere ganger", () => {
    for (let i = 0; i < 20; i++) {
      const [from, reqId] = [newRequestId(), newRequestId()];
      host.guest({ type: "hei", from });
      for (let n = 0; n < 4; n++) expect(join(`Gjest ${i}`, from, reqId).reply.ok).toBe(true);
      now += 2_500;
    }
    expect(names()).toHaveLength(20);
  });

  it("tar imot 20 gjester i samme sekund", () => {
    for (let i = 0; i < 20; i++) expect(join(`Gjest ${i}`).reply.ok).toBe(true);
  });

  it("bremser én avsender, uten å stenge ute andre", () => {
    const results = Array.from({ length: 12 }, (_, i) => join(`Spam ${i}`, "avsender1").reply);
    expect(results.filter((r) => r.ok)).toHaveLength(6);
    expect(results.at(-1).reason).toBe("for ofte");
    expect(join("Kari").reply.ok).toBe(true);
    now += 30_001;
    expect(join("Spam igjen", "avsender1").reply.ok).toBe(true);
  });

  it("lar samme forsøk lykkes etter at bremsen er over", () => {
    for (let i = 0; i < 6; i++) join(`Spam ${i}`, "avsender1");
    expect(join("Kari", "avsender1", "foresporsel1").reply.reason).toBe("for ofte");
    now += 30_001;
    expect(join("Kari", "avsender1", "foresporsel1").reply.ok).toBe(true);
  });

  it("har samlet grense og begrenset minne når avsenderne er oppdiktede", () => {
    actions.addGuest.mockReturnValue({ ok: true });
    let accepted = 0;
    for (let i = 0; i < 5_000; i++) if (join(`Spam ${i}`).reply?.ok) accepted++;
    expect(accepted).toBe(80);
    for (let minute = 0; minute < 30; minute++) {
      now += 60_001;
      for (let i = 0; i < 100; i++) join(`Spam ${minute} ${i}`);
    }
    expect(host.remembered).toBeLessThanOrEqual(300);
    // Flommen på gjestekanalen tar ikke fra fjernkontrollen.
    expect(command({ name: "stopp" }).reply.ok).toBe(true);
  });

  it("låser ikke noen ute når klokken stilles bakover", () => {
    const limiter = new RateLimiter(1, 1000);
    expect(limiter.allow("a", 5_000_000)).toBe(true);
    expect(limiter.allow("a", 1_000)).toBe(true);
    expect(limiter.allow("a", 1_500)).toBe(false);
  });

  it("husker et begrenset antall avsendere", () => {
    const limiter = new RateLimiter(1, 1000, 50);
    for (let i = 0; i < 1000; i++) limiter.allow(`a${i}`, i);
    expect(limiter.size).toBe(50);
  });
});

describe("fjernkontrollen", () => {
  beforeEach(() => fill(3));

  it("utfører alle kommandoene", () => {
    tv.phase = "venter";
    for (const c of [
      { name: "start" }, { name: "stopp" }, { name: "spinn" }, { name: "lyd", muted: true },
      { name: "pause", playerId: "p1", paused: true },
    ]) {
      expect(command(c).reply).toMatchObject({ ok: true });
    }
    for (const control of controls()) expect(control).toHaveBeenCalledTimes(1);
    expect(actions.setMuted).toHaveBeenCalledWith(true);
    expect(actions.setPaused).toHaveBeenCalledWith("p1", true);
  });

  it("utfører samme reqId bare én gang", () => {
    for (let i = 0; i < 5; i++) expect(command({ name: "spinn" }, { reqId: "foresporsel1" }).reply.ok).toBe(true);
    expect(actions.spinNow).toHaveBeenCalledTimes(1);
  });

  it("forkaster gamle kommandoer og ber om ny klokke", () => {
    for (const at of [now - COMMAND_TTL - 1, now + COMMAND_TTL + 1]) {
      expect(command({ name: "start" }, { at })).toMatchObject({ reply: { ok: false, reason: "gammel" }, wantsStatus: true });
    }
    expect(actions.start).not.toHaveBeenCalled();
    expect(command({ name: "start" }, { at: now - COMMAND_TTL + 1000 }).reply.ok).toBe(true);
  });

  it("spinner bare når det går an", () => {
    for (const phase of ["spinner", "viser"] as const) {
      tv.phase = phase;
      expect(host.remoteStatus().canSpin).toBe(false);
      expect(command({ name: "spinn" }).reply.reason).toBe("opptatt");
    }
    tv.phase = "stoppet";
    expect(host.remoteStatus().canSpin).toBe(true);
    tv.players = tv.players.map((p) => ({ ...p, paused: true }));
    expect(command({ name: "spinn" }).reply.reason).toBe("opptatt");
    expect(actions.spinNow).not.toHaveBeenCalled();
  });

  it("avviser ukjente personer og ugyldige kommandoer", () => {
    expect(command({ name: "pause", playerId: "finnes ikke", paused: true }).reply.reason).toBe("ukjent");
    const bad = [
      null, {}, { name: "slett" }, { name: "start", ekstra: 1 }, { name: "lyd" }, { name: "lyd", muted: "ja" },
      { name: "pause", playerId: 1, paused: true }, { name: "__proto__" },
    ];
    for (const c of bad) expect(command(c)).toEqual({});
    expect(command({ name: "start" }, { at: undefined })).toEqual({});
    expect(command({ name: "start" }, { at: Infinity })).toEqual({});
    for (const control of controls()) expect(control).not.toHaveBeenCalled();
  });

  it("bremser en strøm av kommandoer", () => {
    for (let i = 0; i < 200; i++) command({ name: "lyd", muted: i % 2 === 0 });
    expect(actions.setMuted).toHaveBeenCalledTimes(20);
  });

  it("kan ikke legge til gjester", () => {
    expect(host.remote({ type: "bli-med", from: "avsender1", reqId: "foresporsel1", name: "Kari" })).toEqual({});
  });
});

describe("rensing av navn", () => {
  it("fjerner usynlige tegn og retningstegn, men beholder emojier og norske bokstaver", () => {
    expect(cleanName("\u202Eirak\u202C")).toBe("irak");
    expect(cleanName("K\u0007a\u00ADr\uFEFFi\u2066")).toBe("Kari");
    expect(cleanName("Bjørn 👨‍👩‍👧 Æå")).toBe("Bjørn 👨‍👩‍👧 Æå");
    expect(cleanName("Ka\u200Dri")).toBe("Kari");
    expect(cleanName("A\u030Ase")).toBe("Åse");
    expect(cleanName(`a${"\u0336".repeat(50)}b`)).toBe(`a${"\u0336".repeat(3)}b`);
    expect(cleanName("a\uD800b")).toBe("ab");
  });
});
