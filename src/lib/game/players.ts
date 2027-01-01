import { checkName, cleanName, MAX_NAME, nameKey } from "../realtime/text";
import type { GameHistory, Player } from "./types";

// Samme regler på TV-en som på mobilen. Lengdegrensen gjelder nye navn, lengre navn fra gamle data beholdes.
export { cleanName, MAX_NAME, nameKey };

export const MAX_PLAYERS = 60;

export type RejectReason = "duplikat" | "for langt" | "fullt";

export interface AddResult {
  players: Player[];
  added: Player[];
  rejected: { name: string; reason: RejectReason }[];
}

const tooLong = (name: string) => checkName(name) === "for langt";

/** Deler innlimt tekst på komma og linjeskift. */
export const parseNames = (text: string): string[] => text.split(/[,\r\n]+/).map(cleanName).filter((name) => checkName(name) !== "tomt");

/** Id-en til en tidligere deltaker med samme navn, så historikken følger med tilbake. */
export function formerId(name: string, usedIds: Set<string>, history: GameHistory): string | undefined {
  const key = nameKey(name);
  return Object.keys(history.roster).find((id) => !usedIds.has(id) && nameKey(history.roster[id]) === key);
}

export function addPlayers(players: Player[], text: string, history: GameHistory, newId: () => string): AddResult {
  const added: Player[] = [];
  const rejected: AddResult["rejected"] = [];
  const keys = new Set(players.map((p) => nameKey(p.name)));
  const ids = new Set(players.map((p) => p.id));

  for (const name of parseNames(text)) {
    const key = nameKey(name);
    const reason: RejectReason | null = tooLong(name)
      ? "for langt"
      : keys.has(key)
        ? "duplikat"
        : ids.size >= MAX_PLAYERS
          ? "fullt"
          : null;
    if (reason) {
      rejected.push({ name, reason });
      continue;
    }
    const id = formerId(name, ids, history) ?? newId();
    keys.add(key);
    ids.add(id);
    added.push({ id, name, paused: false });
  }
  return { players: added.length ? [...players, ...added] : players, added, rejected };
}

export type RenameError = "tomt" | "for langt" | "duplikat";

export function renamePlayer(
  players: Player[],
  id: string,
  newName: string,
): { players: Player[]; error: RenameError | null } {
  const name = cleanName(newName);
  const key = nameKey(name);
  const current = players.find((p) => p.id === id);
  if (!current || current.name === name) return { players, error: null };
  if (checkName(name) === "tomt") return { players, error: "tomt" };
  if (tooLong(name)) return { players, error: "for langt" };
  if (players.some((p) => p.id !== id && nameKey(p.name) === key)) return { players, error: "duplikat" };
  return { players: players.map((p) => (p.id === id ? { ...p, name } : p)), error: null };
}
