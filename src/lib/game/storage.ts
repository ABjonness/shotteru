import { emptyHistory } from "./engine";
import { checkName } from "../realtime/text";
import { cleanName, formerId, MAX_PLAYERS, nameKey } from "./players";
import { DEFAULT_SETTINGS, mergeSettings, OUTCOME_IDS } from "./settings";
import type { GameHistory, GameSettings, HistoryEntry, OutcomeId, Player } from "./types";

const KEYS = {
  names: "shotterud-names",
  players: "shotterud-players",
  settings: "shotterud-settings",
  history: "shotterud-history",
} as const;
/** Tallene som har egne nøkler fra før. */
const TIME_KEYS = ["minTime", "maxTime", "maxWheels"] as const;

// localStorage kan kaste både ved lesing og skriving (sperret, full), og innholdet kan være ødelagt.
function read(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null");
  } catch {
    return null;
  }
}

function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Spillet går videre uten lagring.
  }
}

type Loose = Record<string, unknown>;
const isObject = (v: unknown): v is Loose => typeof v === "object" && v !== null && !Array.isArray(v);
const objects = (v: unknown): Loose[] => (Array.isArray(v) ? v.filter(isObject) : []);
const strings = (v: unknown): string[] => (Array.isArray(v) ? v.filter((s) => typeof s === "string") : []);
const isText = (v: unknown): v is string => typeof v === "string" && v.trim() !== "";
/** Innenfor det Date kan vise. */
const isTime = (v: unknown): v is number => typeof v === "number" && Math.abs(v) <= 8.64e15;

export function loadSettings(): GameSettings {
  const saved = read(KEYS.settings);
  const times = Object.fromEntries(TIME_KEYS.map((key) => [key, read(`shotterud-${key}`)]));
  return mergeSettings(DEFAULT_SETTINGS, { ...(isObject(saved) ? saved : {}), ...times });
}

export function saveSettings(settings: GameSettings): void {
  const { minTime, maxTime, maxWheels, ...rest } = settings;
  write("shotterud-minTime", minTime);
  write("shotterud-maxTime", maxTime);
  write("shotterud-maxWheels", maxWheels);
  write(KEYS.settings, rest);
}

/** Navnelisten bestemmer hvem som er med. Id og pause kobles på med navnet. */
export function loadPlayers(history: GameHistory, newId: () => string): Player[] {
  const saved = objects(read(KEYS.players)).filter((p) => isText(p.name));
  const savedNames = read(KEYS.names);
  const names = Array.isArray(savedNames) ? strings(savedNames) : saved.map((p) => p.name as string);

  const byName = new Map(saved.map((p) => [nameKey(p.name as string), p]));
  const keys = new Set<string>();
  const ids = new Set<string>();
  const players: Player[] = [];
  for (const raw of names) {
    const name = cleanName(raw);
    const key = nameKey(name);
    if (checkName(name) === "tomt" || keys.has(key) || players.length >= MAX_PLAYERS) continue;
    const match = byName.get(key);
    const savedId = isText(match?.id) && !ids.has(match.id) ? match.id : undefined;
    const id = savedId ?? formerId(name, ids, history) ?? newId();
    keys.add(key);
    ids.add(id);
    players.push({ id, name, paused: match?.paused === true });
  }
  return players;
}

export function savePlayers(players: Player[]): void {
  write(KEYS.names, players.map((p) => p.name));
  write(KEYS.players, players);
}

export function loadHistory(): GameHistory {
  const saved = read(KEYS.history);
  if (!isObject(saved)) return emptyHistory();

  const seen = new Set<string>();
  const entries: HistoryEntry[] = [];
  for (const e of objects(saved.entries)) {
    const { id, roundId, at, playerId, name, outcome } = e;
    if (!isText(id) || !isText(roundId) || !isText(playerId) || !isText(name) || !isTime(at)) continue;
    if (!OUTCOME_IDS.includes(outcome as OutcomeId) || seen.has(id)) continue;
    seen.add(id);
    entries.push({ id, roundId, at, playerId, name, outcome: outcome as OutcomeId, drinkers: [...new Set(strings(e.drinkers))] });
  }
  entries.sort((a, b) => b.at - a.at);

  const roster = Object.fromEntries([
    ...entries.map((e) => [e.playerId, e.name] as const).reverse(),
    ...Object.entries(isObject(saved.roster) ? saved.roster : {}).filter((pair): pair is [string, string] => isText(pair[1])),
  ]);
  const rounds = new Set(entries.map((e) => e.roundId)).size;
  const spins = saved.spins;
  return {
    startedAt: isTime(saved.startedAt) ? saved.startedAt : (entries[entries.length - 1]?.at ?? null),
    spins: Number.isSafeInteger(spins) && (spins as number) >= rounds ? (spins as number) : rounds,
    entries,
    roster,
  };
}

export const saveHistory = (history: GameHistory): void => write(KEYS.history, history);
