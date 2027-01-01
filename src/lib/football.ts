import type { Goal } from "./game/types";
import { newId as randomId } from "./game/ids";

/** En kamp slik edge function football-live sender den. */
export interface MatchInfo {
  id: number;
  homeTeam: string;
  awayTeam: string;
  homeScore: number | null;
  awayScore: number | null;
  status: string;
  minute: number | null;
  utcDate: string;
}

/** Målscorer slik edge function sender den. */
export interface ApiGoal {
  matchId: number;
  team: string;
  player: string;
  minute: number;
}

/** Siste kjente stilling per kamp. null = ukjent. */
export type ScoreBaseline = Record<number, { home: number | null; away: number | null }>;

const NOT_STARTED = ["SCHEDULED", "TIMED", "POSTPONED", "CANCELLED"];
const LIVE = ["IN_PLAY", "LIVE", "PAUSED", "EXTRA_TIME", "PENALTY_SHOOTOUT"];

export const isLive = (match: MatchInfo): boolean => LIVE.includes(match.status);

/** Sammenligner stillingen med forrige henting. Kamper vi ikke har sett før, gir bare utgangspunkt. */
export function diffScores(
  baseline: ScoreBaseline | null,
  matches: MatchInfo[],
  newId: () => string = randomId,
  scorers: ApiGoal[] = [],
): { baseline: ScoreBaseline; goals: Goal[] } {
  const next: ScoreBaseline = { ...baseline };
  const goals: Goal[] = [];

  for (const match of matches) {
    const before = next[match.id];
    const unknown = NOT_STARTED.includes(match.status) ? 0 : null;
    const home = match.homeScore ?? before?.home ?? unknown;
    const away = match.awayScore ?? before?.away ?? unknown;
    next[match.id] = { home, away };
    if (!before) continue;

    let homeScore = Math.min(before.home ?? home ?? 0, home ?? 0);
    let awayScore = Math.min(before.away ?? away ?? 0, away ?? 0);
    const add = (team: string, teamScore: number) =>
      goals.push({
        id: newId(),
        matchId: match.id,
        team,
        homeTeam: match.homeTeam,
        awayTeam: match.awayTeam,
        homeScore,
        awayScore,
        ...findScorer(scorers, match.id, team, teamScore),
      });
    while (homeScore < (home ?? 0)) add(match.homeTeam, ++homeScore);
    while (awayScore < (away ?? 0)) add(match.awayTeam, ++awayScore);
  }
  return { baseline: next, goals };
}

/** Lagets mål nummer n, når API-et har et ekte navn på det. */
function findScorer(scorers: ApiGoal[], matchId: number, team: string, n: number) {
  const scorer = scorers.filter((s) => s.matchId === matchId && s.team === team)[n - 1];
  const player = scorer?.player?.trim();
  if (!player || player === "Ukjent spiller") return { player: null, minute: null };
  return { player, minute: scorer.minute || null };
}

/** Kampene som skal vises: pågående, så kommende etter tid, så ferdige med den nyeste først. */
export function pickMatches(matches: MatchInfo[], max = 5): MatchInfo[] {
  const group = (m: MatchInfo) => (isLive(m) ? 0 : m.status === "SCHEDULED" || m.status === "TIMED" ? 1 : 2);
  const time = (m: MatchInfo) => Date.parse(m.utcDate) || 0;
  return [...matches]
    .sort((a, b) => group(a) - group(b) || (group(a) === 2 ? time(b) - time(a) : time(a) - time(b)))
    .slice(0, max);
}

export function filterGoals(goals: Goal[], excludedMatchIds: Iterable<number>): Goal[] {
  const excluded = new Set(excludedMatchIds);
  return goals.filter((g) => !excluded.has(g.matchId));
}

const clockTime = (utcDate: string) => {
  const date = new Date(utcDate);
  return Number.isNaN(date.getTime())
    ? "Kommer"
    : date.toLocaleTimeString("nb-NO", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Oslo" });
};

/** Kort tekst om kampen: klokkeslett, minutt eller hvordan den endte. */
export function matchStatus(m: MatchInfo): string {
  if (m.status === "PAUSED") return "Pause";
  if (isLive(m)) return m.minute ? `${m.minute}. min` : "Nå";
  if (m.status === "FINISHED" || m.status === "AWARDED") return "Ferdig";
  if (m.status === "SCHEDULED" || m.status === "TIMED") return clockTime(m.utcDate);
  if (m.status === "SUSPENDED") return "Avbrutt";
  return m.status === "POSTPONED" ? "Utsatt" : "Avlyst";
}

/** «Arsenal FC» blir «Arsenal», så navnet får plass på kampkortet. */
export const shortTeam = (name: string) => name.replace(/^A?FC |^CF | A?FC$| CF$/g, "").trim() || name;
