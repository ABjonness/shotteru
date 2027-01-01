// Rensing av tekst fra fremmede mobiler.

export const MAX_NAME = 30;

// Usynlige tegn som ikke er i gruppen Cf: fyllere som tar plass uten å synes.
const INVISIBLE = /[\p{Cc}\p{Cs}\p{Co}\u115F\u1160\u2800\u3164\uFFA0]|\u034F|\u17B4|\u17B5/u;
const FORMAT = /\p{Cf}/u;
// Velger utseendet på tegnet foran. Gir bare mening etter en emoji eller et tall.
const VARIANT = /[\uFE00-\uFE0F\u180B-\u180D\u{E0100}-\u{E01EF}]/u;
const TAKES_VARIANT = /[\p{Extended_Pictographic}0-9#*]/u;
// Flaggene til England, Skottland og Wales er et svart flagg fulgt av usynlige bokstaver.
const TAG = /[\u{E0020}-\u{E007F}]/u;
const ZWJ = "\u200D";
const EMOJI_PART = /[\p{Extended_Pictographic}\p{Emoji_Modifier}\uFE0F]/u;

/** Fjerner kontrolltegn, usynlige tegn og tegn som snur tekstretningen. Sammensatte emojier beholdes. */
export function stripHidden(text: string, keep = ""): string {
  const chars = [...text];
  // Ser på det som er beholdt så langt, slik at en ny rensing ikke endrer noe.
  const kept: string[] = [];
  const keeps = (c: string, next = "") => {
    const before = kept[kept.length - 1] ?? "";
    if (keep.includes(c)) return true;
    if (c === ZWJ) return EMOJI_PART.test(before) && /\p{Extended_Pictographic}/u.test(next);
    if (VARIANT.test(c)) return TAKES_VARIANT.test(before);
    if (TAG.test(c)) return before === "🏴" || TAG.test(before);
    return !INVISIBLE.test(c) && !FORMAT.test(c);
  };
  chars.forEach((c, i) => {
    if (keeps(c, chars[i + 1])) kept.push(c);
  });
  return kept.join("");
}

export const textLength = (text: string) => [...text].length;

/** Navn på én linje. Komma blir mellomrom, fordi TV-en deler navnelister på komma. */
export const cleanName = (raw: string): string =>
  stripHidden(raw, "\t\n\v\f\r")
    .replace(/[\s,]+/g, " ")
    .normalize("NFC")
    // Lange rekker av aksenter kan dekke linjene rundt.
    .replace(/(\p{M}{3})\p{M}+/gu, "$1")
    .trim();

/** Nøkkel for sammenligning. ❤ og ❤️ er samme navn. */
export const nameKey = (name: string) => cleanName(name).replace(/[\uFE0E\uFE0F]/g, "").toLocaleLowerCase("nb");

export type NameError = "tomt" | "for langt";

export function checkName(name: string): NameError | null {
  if (!/[\p{L}\p{N}\p{P}\p{S}]/u.test(name)) return "tomt";
  return textLength(name) > MAX_NAME ? "for langt" : null;
}
