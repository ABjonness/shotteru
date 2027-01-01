import { themes, type Theme } from "./themes";

/** Valget som lar temaet følge kalenderen. Da lagres ikke noe tema. */
export const AUTO = "auto";

/** En fest hører til dagen den startet. Derfor skifter temaet klokken 6, ikke ved midnatt. */
const DAY_STARTS = 6;

/** Første påskedag (gregoriansk kalender). */
function easter(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const n = h + l - 7 * m + 114;
  return new Date(year, Math.floor(n / 31) - 1, (n % 31) + 1);
}

const addDays = (date: Date, days: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
/** Måned og dag som ett tall, 17. mai er 517. */
const key = (date: Date) => (date.getMonth() + 1) * 100 + date.getDate();

/** Id-en til temaet som passer til tidspunktet, i lokal tid. */
export function autoThemeId(now: Date): string {
  const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (now.getHours() < DAY_STARTS ? 1 : 0));
  const year = day.getFullYear();
  const today = key(day);
  const between = (from: number, to: number) => today >= from && today <= to;

  // Merkedagene går foran årstidene.
  if (today === 1231 || today === 101) return "nyttarsaften";
  if (today === 517) return "17mai";
  if (between(1024, 1101)) return "halloween";
  if (between(1201, 1230)) return "jul";

  // Fra lørdag før palmesøndag til og med 2. påskedag.
  const sunday = easter(year);
  if (between(key(addDays(sunday, -8)), key(addDays(sunday, 1)))) return "afterski";

  // I München starter den første lørdag etter 15. september og varer i 16 dager, minst til 3. oktober.
  const sept16 = new Date(year, 8, 16);
  const start = addDays(sept16, 6 - sept16.getDay());
  if (between(key(start), Math.max(key(addDays(start, 15)), 1003))) return "oktoberfest";

  if (between(301, 531)) return "var";
  if (between(601, 831)) return "sommer";
  if (between(901, 1130)) return "host";
  return "vinter";
}

export const autoTheme = (now = new Date()): Theme => themes.find((t) => t.id === autoThemeId(now))!;

/** Tid til temaet kan skifte neste gang, i millisekunder. */
export function msToNextDay(now: Date): number {
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + (now.getHours() < DAY_STARTS ? 0 : 1), DAY_STARTS);
  return next.getTime() - now.getTime();
}
