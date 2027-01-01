import { describe, expect, it } from "vitest";
import { diffScores, filterGoals, pickMatches, type ApiGoal, type MatchInfo, type ScoreBaseline } from "./football";
import { counter } from "./game/testUtils";

const match = (homeScore: number | null, awayScore: number | null, extra: Partial<MatchInfo> = {}): MatchInfo => ({
  id: 1, homeTeam: "Blåbyen", awayTeam: "Rødvik", homeScore, awayScore,
  status: "IN_PLAY", minute: null, utcDate: "2026-06-20T18:00:00Z", ...extra,
});

/** Kjører flere hentinger på rad og gir målene fra hver av dem som «hjemme-borte». */
function polls(...fetches: MatchInfo[][]) {
  let baseline: ScoreBaseline | null = null;
  const newId = counter();
  return fetches.map((matches) => {
    const result = diffScores(baseline, matches, newId);
    baseline = result.baseline;
    return result.goals.map((g) => `${g.homeScore}-${g.awayScore}`);
  });
}

describe("diffScores", () => {
  it("bruker første henting som utgangspunkt", () => {
    expect(polls([match(2, 1)], [match(2, 1)], [match(3, 1)])).toEqual([[], [], ["3-1"]]);
  });

  it("gir ett mål per mål, også uten målscorere", () => {
    expect(polls([match(0, 0)], [match(1, 0)], [match(2, 0)], [match(4, 0)])).toEqual([[], ["1-0"], ["2-0"], ["3-0", "4-0"]]);
    expect(polls([match(0, 0)], [match(1, 2)])[1]).toEqual(["1-0", "1-1", "1-2"]);
  });

  it("gir ingenting for annullerte mål, men teller neste mål", () => {
    expect(polls([match(1, 1)], [match(0, 1)], [match(0, 1)], [match(1, 1)])).toEqual([[], [], [], ["1-1"]]);
    expect(polls([match(1, 1)], [match(0, 2)])[1]).toEqual(["0-2"]);
  });

  it("regner kamp som ikke har startet, som 0-0", () => {
    const before = match(null, null, { status: "TIMED" });
    expect(polls([before], [match(1, 0)])).toEqual([[], ["1-0"]]);
    expect(polls([before], [match(null, null)], [match(0, 1)])).toEqual([[], [], ["0-1"]]);
  });

  it("beholder stillingen når den mangler i en henting", () => {
    expect(polls([match(2, 0)], [match(null, null)], [match(2, 0)], [match(3, 0)])).toEqual([[], [], [], ["3-0"]]);
  });

  it("venter på en kjent stilling når en pågående kamp mangler den", () => {
    expect(polls([match(null, null)], [match(2, 0)], [match(3, 0)])).toEqual([[], [], ["3-0"]]);
  });

  it("nye kamper får utgangspunkt, og kamper som forsvinner, beholder sitt", () => {
    const other = match(3, 3, { id: 2 });
    expect(polls([match(1, 0)], [match(1, 0), other], [other], [match(2, 0), other])).toEqual([[], [], [], ["2-0"]]);
    expect(polls([], [match(2, 0)])).toEqual([[], []]);
  });

  it("tar bare med ekte navn på målscorer", () => {
    const scorers: ApiGoal[] = [
      { matchId: 1, team: "Blåbyen", player: "Nils Vik", minute: 12 },
      { matchId: 1, team: "Rødvik", player: "Ukjent spiller", minute: 30 },
      { matchId: 1, team: "Blåbyen", player: "Jo Dal", minute: 44 },
    ];
    const { goals } = diffScores({ 1: { home: 1, away: 0 } }, [match(3, 1)], counter("m"), scorers);
    expect(goals).toEqual([
      { id: "m1", matchId: 1, team: "Blåbyen", homeTeam: "Blåbyen", awayTeam: "Rødvik", homeScore: 2, awayScore: 0, player: "Jo Dal", minute: 44 },
      { id: "m2", matchId: 1, team: "Blåbyen", homeTeam: "Blåbyen", awayTeam: "Rødvik", homeScore: 3, awayScore: 0, player: null, minute: null },
      { id: "m3", matchId: 1, team: "Rødvik", homeTeam: "Blåbyen", awayTeam: "Rødvik", homeScore: 3, awayScore: 1, player: null, minute: null },
    ]);
    expect(filterGoals(goals, [1])).toEqual([]);
    expect(filterGoals(goals, new Set([2]))).toEqual(goals);
  });
});

it("pickMatches viser pågående, så kommende, så de nyeste ferdige", () => {
  const at = (id: number, status: string, hour: number) =>
    match(0, 0, { id, status, utcDate: `2026-06-20T${String(hour).padStart(2, "0")}:00:00Z` });
  const list = [at(1, "FINISHED", 10), at(2, "TIMED", 21), at(3, "FINISHED", 12), at(4, "TIMED", 19), at(5, "PAUSED", 17), at(6, "IN_PLAY", 16)];
  expect(pickMatches(list).map((m) => m.id)).toEqual([6, 5, 4, 2, 3]);
  expect(pickMatches(list, 10).map((m) => m.id)).toEqual([6, 5, 4, 2, 3, 1]);
  expect(list[0].id).toBe(1);
});
