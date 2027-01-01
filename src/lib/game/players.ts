import type { GameHistory, Player } from "./types";

export const MAX_PLAYERS = 60;
/** Gjelder nye navn. Lengre navn fra gamle data beholdes. */
export const MAX_NAME = 30;

export type RejectReason = "duplikat" | "for langt" | "fullt";

export interface AddResult {
  players: Player[];
  added: Player[];
  rejected: { name: string; reason: RejectReason }[];
}

// Kontrolltegn, usynlige mellomrom og tegn som snur tekstretningen.
const HIDDEN = /[\p{Cc}\u200B\u200E\u200F\u202A-\u202E\u2060\u2066-\u2069\uFEFF]/gu;

/** Fjerner usynlige tegn og ekstra mellomrom. */
export const cleanName = (name: string): string =>
  name.replace(/\s+/g, " ").replace(HIDDEN, "").replace(/ +/g, " ").trim().normalize("NFC");

/** Nøkkel for sammenligning av navn. */
export const nameKey = (name: string): string => cleanName(name).toLocaleLowerCase("nb");

const tooLong = (name: string) => [...name].length > MAX_NAME;

/** Deler innlimt tekst på komma og linjeskift. */
export const parseNames = (text: string): string[] => text.split(/[,\r\n]+/).map(cleanName).filter(Boolean);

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
  if (!name) return { players, error: "tomt" };
  if (tooLong(name)) return { players, error: "for langt" };
  if (players.some((p) => p.id !== id && nameKey(p.name) === key)) return { players, error: "duplikat" };
  return { players: players.map((p) => (p.id === id ? { ...p, name } : p)), error: null };
}
