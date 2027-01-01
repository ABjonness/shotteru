import { describe, expect, it } from "vitest";
import { createState, emptyHistory, step } from "./engine";
import { addPlayers, cleanName, MAX_PLAYERS, parseNames, renamePlayer } from "./players";
import { displayName, summary, topList } from "./stats";
import { counter, makePlayers, seededRng } from "./testUtils";
import type { GameHistory, HistoryEntry } from "./types";

const none = emptyHistory();
const entry = (playerId: string, at: number, drinkers = [playerId]): HistoryEntry => ({
  id: `${playerId}${at}`, roundId: `r${at}`, at, playerId, name: playerId, outcome: "shot", drinkers,
});

describe("deltakere", () => {
  it("deler på komma og linjeskift og rydder mellomrom og usynlige tegn", () => {
    expect(parseNames("  Ola   Nordby, Kari\r\nPer\n\n,\u200B, Ås\tLie")).toEqual(["Ola Nordby", "Kari", "Per", "Ås Lie"]);
  });

  it("fjerner usynlige variantvelgere, men beholder dem i emojier og flagg", () => {
    const england = "🏴\u{E0067}\u{E0062}\u{E0065}\u{E006E}\u{E0067}\u{E007F}";
    const { added, rejected } = addPlayers([], `Ola, Ola\uFE0F, ❤\uFE0F, ❤, ${england}, 🏴, Kari\u{E0067}, \u0301`, none, counter());
    expect(added.map((p) => p.name)).toEqual(["Ola", "❤\uFE0F", england, "🏴", "Kari"]);
    expect(rejected.map((r) => r.reason)).toEqual(["duplikat", "duplikat"]);
  });

  it("gir samme navn når et renset navn renses på nytt", () => {
    const parts = ["a", "\uFE0F", "\u200D", "😀", "👩", "🚀", "🏴", "\u{E0067}", "\u{1F3FD}", "\u0301", "1", "\u20E3", " "];
    const rng = seededRng(7);
    for (let i = 0; i < 5000; i++) {
      const raw = Array.from({ length: 6 }, () => parts[Math.floor(rng() * parts.length)]).join("");
      const once = cleanName(raw);
      expect(cleanName(once), JSON.stringify(raw)).toBe(once);
    }
    expect(cleanName("👩\u{1F3FD}\u200D🚀")).toBe("👩\u{1F3FD}\u200D🚀");
    expect(cleanName("🏳\uFE0F\u200D🌈")).toBe("🏳\uFE0F\u200D🌈");
    expect(cleanName("❤\uFE0F\u200D🔥")).toBe("❤\uFE0F\u200D🔥");
  });

  it("avviser duplikater, for lange navn og mer enn 60", () => {
    const start = addPlayers([], "Åse", none, counter()).players;
    const result = addPlayers(start, `åSE, Kari, kari , ${"x".repeat(31)}, ${"y".repeat(30)}`, none, counter("n"));
    expect(result.added.map((p) => p.name)).toEqual(["Kari", "y".repeat(30)]);
    expect(result.rejected.map((r) => r.reason)).toEqual(["duplikat", "duplikat", "for langt"]);

    const full = addPlayers(makePlayers(MAX_PLAYERS - 1), "Nest sist, Sist", none, counter("n"));
    expect(full.players).toHaveLength(MAX_PLAYERS);
    expect(full.rejected).toEqual([{ name: "Sist", reason: "fullt" }]);
  });

  it("gir samme liste tilbake når ingen legges til", () => {
    const players = makePlayers(2);
    expect(addPlayers(players, " , ", none, counter()).players).toBe(players);
  });

  it("endrer navn, men ikke til et som er tomt, for langt eller i bruk", () => {
    const players = makePlayers(2);
    expect(renamePlayer(players, "p0", " Nora ").players[0]).toEqual({ id: "p0", name: "Nora", paused: false });
    expect(renamePlayer(players, "p0", "DELTAKER 1").error).toBeNull();
    for (const [name, error] of [[" ", "tomt"], ["x".repeat(31), "for langt"], ["deltaker  2", "duplikat"]]) {
      expect(renamePlayer(players, "p0", name)).toEqual({ players, error });
    }
  });

  it("lar historikken følge med ved navnebytte, og gir tilbake id-en etter sletting", () => {
    const ctx = { now: 1000, rng: seededRng(1), newId: counter("n") };
    let state = createState({ players: makePlayers(1) });
    state = step(state, { type: "SPIN_NOW" }, ctx);
    state = step(state, { type: "TICK" }, { ...ctx, now: 7000 });
    state = step(state, { type: "SET_PLAYERS", players: renamePlayer(state.players, "p0", "Nora").players }, ctx);
    expect(topList(state.history, state.players)).toMatchObject([{ id: "p0", name: "Nora", shots: 1, inGame: true }]);

    state = step(state, { type: "SET_PLAYERS", players: [] }, ctx);
    expect(topList(state.history, state.players)).toMatchObject([{ name: "Nora", shots: 1, inGame: false }]);
    expect(addPlayers([], "nora", state.history, counter("ny")).players[0].id).toBe("p0");
    expect(addPlayers([], "Deltaker 1", state.history, counter("ny")).players[0].id).toBe("ny1");
    // En annen som alt bruker id-en, skal ikke miste den.
    expect(addPlayers([{ id: "p0", name: "Ida", paused: false }], "Nora", state.history, counter("ny")).added[0].id).toBe("ny1");
  });
});

describe("statistikk", () => {
  const history: GameHistory = {
    startedAt: 1000,
    spins: 4,
    entries: [entry("p1", 90_000, ["p0", "p1"]), entry("p0", 50_000), entry("p1", 20_000, []), entry("borte", 10_000)],
    roster: { p0: "Gammelt", p1: "Gammelt", borte: "Slettet" },
  };

  it("sorterer topplisten og tar med slettede som har fått shots", () => {
    expect(topList(history, makePlayers(3)).map((r) => [r.name, r.shots])).toEqual([
      ["Deltaker 1", 2], ["Deltaker 2", 1], ["Slettet", 1], ["Deltaker 3", 0],
    ]);
    expect(displayName("finnes ikke", [], history)).toBe("Ukjent");
  });

  it("lager oppsummering", () => {
    const s = summary(history, makePlayers(3), 101_000);
    expect(s.most.map((r) => r.id)).toEqual(["p0"]);
    expect(s.least.map((r) => r.id)).toEqual(["p2"]);
    expect(s).toMatchObject({ longestGap: { id: "p1", name: "Deltaker 2", ms: 70_000 }, spins: 4, durationMs: 100_000 });
  });

  it("tåler en tom kveld", () => {
    expect(summary(none, [], 5)).toEqual({ most: [], least: [], longestGap: null, spins: 0, durationMs: 0 });
  });
});
