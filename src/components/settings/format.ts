import type { AddResult, RejectReason } from "@/lib/game";
import { MAX_NAME, MAX_PLAYERS } from "@/lib/game";

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** 200 -> «3 min 20 s» */
export function shortTime(seconds: number): string {
  const [m, s] = [Math.floor(seconds / 60), seconds % 60];
  return [m && `${m} min`, (s || !m) && `${s} s`].filter(Boolean).join(" ");
}

/** For skjermleser: 200 -> «3 minutter og 20 sekunder» */
export function longTime(seconds: number): string {
  const [m, s] = [Math.floor(seconds / 60), seconds % 60];
  return [m && plural(m, "minutt", "minutter"), (s || !m) && plural(s, "sekund", "sekunder")]
    .filter(Boolean)
    .join(" og ");
}

/** Uten sekunder når det har gått mer enn ett minutt. */
export function duration(ms: number): string {
  const minutes = Math.floor(ms / 60_000);
  if (minutes < 1) return `${Math.floor(ms / 1000)} s`;
  const [h, m] = [Math.floor(minutes / 60), minutes % 60];
  return [h && `${h} t`, (m || !h) && `${m} min`].filter(Boolean).join(" ");
}

/** Opptil tre navn, så «og N til». */
export function joinNames(names: string[], max = 3): string {
  if (names.length > max) return `${names.slice(0, max).join(", ")} og ${names.length - max} til`;
  return names.length < 2 ? (names[0] ?? "") : `${names.slice(0, -1).join(", ")} og ${names[names.length - 1]}`;
}

export function addMessage({ added, rejected }: AddResult): string {
  const names = (reason: RejectReason) => joinNames(rejected.filter((r) => r.reason === reason).map((r) => r.name));
  const [duplicate, long, full] = [names("duplikat"), names("for langt"), names("fullt")];
  return [
    added.length === 1 && `La til ${added[0].name}.`,
    added.length > 1 && `La til ${added.length} deltakere.`,
    duplicate && `Allerede med: ${duplicate}.`,
    long && `For langt navn, maks ${MAX_NAME} tegn: ${long}.`,
    full && `Listen er full, maks ${MAX_PLAYERS}. Ikke lagt til: ${full}.`,
  ]
    .filter(Boolean)
    .join(" ") || "Skriv et navn først.";
}
