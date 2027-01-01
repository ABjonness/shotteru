// Rensing av tekst fra fremmede mobiler.

export const MAX_NAME = 30;

// Usynlige tegn som ikke er i gruppen Cf: fyllere som tar plass uten å synes.
const INVISIBLE = /[\p{Cc}\p{Cs}\p{Co}\u115F\u1160\u2800\u3164\uFFA0]|\u034F|\u17B4|\u17B5/u;
const FORMAT = /\p{Cf}/u;
const ZWJ = "\u200D";
const EMOJI_PART = /[\p{Extended_Pictographic}\p{Emoji_Modifier}\uFE0F]/u;

/** Fjerner kontrolltegn, usynlige tegn og tegn som snur tekstretningen. Sammensatte emojier beholdes. */
export function stripHidden(text: string, keep = ""): string {
  const chars = [...text];
  return chars
    .filter((c, i) => {
      if (keep.includes(c)) return true;
      if (c === ZWJ) return EMOJI_PART.test(chars[i - 1] ?? "") && EMOJI_PART.test(chars[i + 1] ?? "");
      return !INVISIBLE.test(c) && !FORMAT.test(c);
    })
    .join("");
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

export const nameKey = (name: string) => cleanName(name).toLocaleLowerCase("nb");

export type NameError = "tomt" | "for langt";

export function checkName(name: string): NameError | null {
  if (!/[\p{L}\p{N}\p{P}\p{S}]/u.test(name)) return "tomt";
  return textLength(name) > MAX_NAME ? "for langt" : null;
}
