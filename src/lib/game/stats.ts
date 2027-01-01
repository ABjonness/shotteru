import type { GameHistory, Player } from "./types";

export interface TopRow {
  id: string;
  name: string;
  shots: number;
  paused: boolean;
  /** Usant når personen er slettet fra deltakerlisten. */
  inGame: boolean;
}

export interface Summary {
  /** Alle som deler førsteplassen. Tom når ingen har fått shots. */
  most: TopRow[];
  /** Færrest shots blant dem som fortsatt er med. */
  least: TopRow[];
  /** Lengste tid mellom to treff for samme person. */
  longestGap: { id: string; name: string; ms: number } | null;
  spins: number;
  durationMs: number;
}

/** Antall shots hver person selv skal ta. */
export function shotCounts(history: GameHistory): Map<string, number> {
  const counts = new Map<string, number>();
  for (const entry of history.entries) {
    for (const id of entry.drinkers) counts.set(id, (counts.get(id) ?? 0) + 1);
  }
  return counts;
}

/** Gjeldende navn, også for slettede personer. */
export const displayName = (id: string, players: Player[], history: GameHistory): string =>
  players.find((p) => p.id === id)?.name ?? history.roster[id] ?? "Ukjent";

/** Alle deltakere, pluss slettede personer som har fått shots. Flest først. */
export function topList(history: GameHistory, players: Player[]): TopRow[] {
  const counts = shotCounts(history);
  const rows: TopRow[] = players.map((p) => ({
    id: p.id,
    name: p.name,
    shots: counts.get(p.id) ?? 0,
    paused: p.paused,
    inGame: true,
  }));
  const inGame = new Set(players.map((p) => p.id));
  for (const [id, shots] of counts) {
    if (!inGame.has(id)) rows.push({ id, name: displayName(id, players, history), shots, paused: false, inGame: false });
  }
  return rows.sort((a, b) => b.shots - a.shots || a.name.localeCompare(b.name, "nb"));
}

export function summary(history: GameHistory, players: Player[], now: number): Summary {
  const rows = topList(history, players);
  const current = rows.filter((r) => r.inGame);
  const max = rows[0]?.shots ?? 0;
  const min = current[current.length - 1]?.shots;

  let longestGap: Summary["longestGap"] = null;
  const nextHit = new Map<string, number>();
  for (const { playerId, at } of history.entries) {
    const ms = (nextHit.get(playerId) ?? at) - at;
    if (ms > (longestGap?.ms ?? 0)) longestGap = { id: playerId, name: displayName(playerId, players, history), ms };
    nextHit.set(playerId, at);
  }

  return {
    most: max > 0 ? rows.filter((r) => r.shots === max) : [],
    least: current.filter((r) => r.shots === min),
    longestGap,
    spins: history.spins,
    durationMs: history.startedAt === null ? 0 : Math.max(0, now - history.startedAt),
  };
}
