import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { emptyHistory } from "./engine";
import { DEFAULT_SETTINGS } from "./settings";
import { topList } from "./stats";
import { loadHistory, loadPlayers, loadSettings, saveHistory, savePlayers, saveSettings } from "./storage";
import { counter, makePlayers } from "./testUtils";
import type { GameHistory } from "./types";

const set = (key: string, value: unknown) =>
  localStorage.setItem(`shotterud-${key}`, typeof value === "string" ? value : JSON.stringify(value));
const load = () => {
  const history = loadHistory();
  return { history, players: loadPlayers(history, counter("ny")), settings: loadSettings() };
};

beforeEach(() => localStorage.clear());
afterEach(() => vi.restoreAllMocks());

const entry = { id: "e1", roundId: "r1", at: 1000, playerId: "p0", name: "Ola", outcome: "shot", drinkers: ["p0"] };

describe("lagring", () => {
  it("gir standardverdier uten lagrede data", () => {
    expect(load()).toEqual({ history: emptyHistory(), players: [], settings: DEFAULT_SETTINGS });
  });

  it("leser gamle data", () => {
    set("names", ["Ola", "Kari"]);
    set("minTime", "30");
    set("maxTime", "90");
    set("maxWheels", "2");
    const { players, settings } = load();
    expect(players).toEqual([{ id: "ny1", name: "Ola", paused: false }, { id: "ny2", name: "Kari", paused: false }]);
    expect(settings).toEqual({ ...DEFAULT_SETTINGS, minTime: 30, maxTime: 90, maxWheels: 2 });
  });

  it("leser tilbake det som ble lagret", () => {
    const players = makePlayers(3).map((p, i) => ({ ...p, paused: i === 1 }));
    const settings = { ...DEFAULT_SETTINGS, minTime: 5, maxShots: 4, warning: false };
    const history = { startedAt: 500, spins: 1, entries: [entry], roster: { p0: "Ola" } } as GameHistory;
    savePlayers(players);
    saveSettings(settings);
    saveHistory(history);
    expect(load()).toEqual({ players, settings, history });
    expect(JSON.parse(localStorage.getItem("shotterud-names")!)).toEqual(players.map((p) => p.name));
  });

  it("kobler navn uten id til historikken", () => {
    set("names", ["ola"]);
    set("history", { entries: [entry] });
    const { history, players } = load();
    expect(topList(history, players)).toMatchObject([{ id: "p0", name: "ola", shots: 1 }]);
    expect(history).toMatchObject({ startedAt: 1000, spins: 1, roster: { p0: "Ola" } });
  });

  it("tåler ødelagte verdier i alle nøkler", () => {
    const broken = [
      "", "{", "null", "undefined", "NaN", "abc", "-1", "1e999", "99999999", "true", '"tekst"', "[]", "{}", "[null]",
      "[[]]", "[1,2]", '[{"id":1,"name":2}]', '{"entries":5,"roster":7}', '{"entries":[null,1,{}],"spins":-3,"startedAt":"x"}',
      '{"outcomes":null}', '{"outcomes":{"shot":5},"showSeconds":"8","maxShots":-2,"minGap":null}', '{"__proto__":{"a":1}}',
    ];
    for (const value of broken) {
      localStorage.clear();
      for (const key of ["names", "players", "settings", "history", "minTime", "maxTime", "maxWheels"]) set(key, value);
      const { history, players, settings } = load();
      expect(players, value).toEqual([]);
      expect(history, value).toEqual(emptyHistory());
      expect(settings, value).toEqual(DEFAULT_SETTINGS);
    }
  });

  it("beholder det som er gyldig og dropper resten", () => {
    set("names", ["Ola", 5, null, " OLA ", "", "Kari"]);
    set("players", [{ id: "a", name: "Ola", paused: "ja" }, { id: "a", name: "Kari", paused: true }]);
    set("history", {
      entries: [
        entry, entry, { ...entry, id: "e2", at: 2000, drinkers: ["p0", "p0", 3] }, { ...entry, id: "e3", at: 1e300 },
        { ...entry, id: "e4", outcome: "øl" },
      ],
      spins: 0, roster: { p0: "Per", x: 3 },
    });
    set("minTime", "700");
    const { history, players, settings } = load();
    expect(players).toEqual([{ id: "a", name: "Ola", paused: false }, { id: "ny1", name: "Kari", paused: true }]);
    expect(history.entries.map((e) => [e.id, e.drinkers])).toEqual([["e2", ["p0"]], ["e1", ["p0"]]]);
    expect(history).toMatchObject({ spins: 1, roster: { p0: "Per" } });
    expect(settings).toMatchObject({ minTime: 700, maxTime: 700 });
  });

  it("bruker deltakerlisten når navnelisten er ødelagt, og tar høyst 60", () => {
    set("names", "{");
    set("players", makePlayers(2));
    expect(load().players).toEqual(makePlayers(2));
    set("names", Array.from({ length: 80 }, (_, i) => `Navn ${i}`));
    expect(load().players).toHaveLength(60);
  });

  it("kaster ikke når localStorage er sperret eller full", () => {
    const fail = () => { throw new DOMException("nei", "QuotaExceededError"); };
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(fail);
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(fail);
    expect(load().settings).toEqual(DEFAULT_SETTINGS);
    savePlayers([]);
    saveSettings(DEFAULT_SETTINGS);
    saveHistory(emptyHistory());
  });
});
