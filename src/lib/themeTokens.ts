import { contrast, fromLch, nudge, toLch } from "./contrast";
import type { Theme } from "./themes";

/** Ugjennomsiktige farger (#rrggbb). Tekst/bakgrunn-parene har kontrast på minst 4,5:1. */
export interface ThemeTokens {
  panelBg: string;
  panelText: string;
  panelMuted: string;
  accentBg: string;
  accentText: string;
  wheelBg: string;
  wheelText: string;
  /** Minst 3:1 mot wheelBg. */
  wheelLine: string;
  selBg: string;
  selText: string;
  resultBg: string;
  resultText: string;
  buttonBg: string;
  buttonText: string;
  /** Minst 3:1 mot panelBg, buttonBg og wheelBg. */
  focus: string;
  /** Tekst på panelBg eller buttonBg. Som knappefarge: bruk panelBg som tekst. */
  danger: string;
}

const TEXT = 4.5;
const LINE = 3;
/** Skarpere farger enn dette (som ren rød) flimrer på TV. */
const MAX_CHROMA = 0.2;

const calm = (hex: string) => {
  const lch = toLch(hex);
  return lch.c > MAX_CHROMA ? fromLch({ ...lch, c: MAX_CHROMA }) : hex.toLowerCase();
};

const darkTint = (bg: string) => {
  const { c, h } = toLch(bg);
  return fromLch({ l: 0.2, c: Math.min(c, 0.05), h });
};

/** To mettede farger med ulik fargetone, for eksempel blått på rødt. */
function clashes(a: string, b: string) {
  const [x, y] = [toLch(a), toLch(b)];
  const diff = Math.abs(Math.atan2(Math.sin(x.h - y.h), Math.cos(x.h - y.h)));
  return x.c > 0.1 && y.c > 0.1 && diff > Math.PI / 3 && contrast(a, b) < 7;
}

/** Beholder tekstfargen hvis den er lesbar. Ellers hvit tekst, med litt mørkere flate om nødvendig, eller mørk tekst. */
function surface(bgIn: string, preferred: string): [bg: string, text: string] {
  const bg = calm(bgIn);
  const text = calm(preferred);
  if (!clashes(text, bg)) {
    if (contrast(text, bg) >= TEXT) return [bg, text];
    if (contrast(text, bg) >= LINE && toLch(text).c > 0.03) return [bg, nudge(text, [bg], TEXT)];
  }
  if (contrast("#ffffff", bg) >= LINE) return [nudge(bg, ["#ffffff"], TEXT), "#ffffff"];
  return [bg, nudge(darkTint(bg), [bg], TEXT)];
}

export function themeTokens(theme: Theme): ThemeTokens {
  const [wheelBg, wheelText] = surface(theme.wheelBg, theme.wheelText);
  const [selBg, selText] = surface(theme.wheelSelectedBg, theme.wheelSelectedText);
  const [accentBg, accentText] = surface(theme.accent, "#ffffff");

  // Panelene får hjulets fargetone, men er roligere enn hjulet.
  const base = toLch(theme.wheelBg);
  const light = base.l > 0.6;
  const shade = (l: number) => fromLch({ l, c: Math.min(base.c, light ? 0.025 : 0.09), h: base.h });
  const panelBg = shade(light ? 0.97 : 0.25);
  const buttonBg = shade(light ? 0.89 : 0.35);
  const resultBg = shade(light ? 0.98 : 0.2);

  const readable = [theme.text, light ? darkTint(theme.wheelBg) : "#ffffff"];
  const panelText = (readable.find((c) => contrast(c, buttonBg) >= 7) ?? readable[1]).toLowerCase();
  const text = toLch(panelText);
  const panelMuted = nudge(
    fromLch({ ...text, l: text.l + (light ? 0.22 : -0.2) }),
    [panelBg, buttonBg],
    TEXT,
  );

  return {
    panelBg,
    panelText,
    panelMuted,
    accentBg,
    accentText,
    wheelBg,
    wheelText,
    wheelLine: nudge(calm(theme.wheelAccent), [wheelBg], LINE),
    selBg,
    selText,
    resultBg,
    resultText: contrast(selBg, resultBg) >= 7 ? selBg : panelText,
    buttonBg,
    buttonText: panelText,
    focus: nudge(calm(theme.accent), [panelBg, buttonBg, wheelBg], LINE),
    danger: nudge("#dc2626", [panelBg, buttonBg], TEXT),
  };
}

const CSS_NAMES: Record<keyof ThemeTokens, string> = {
  panelBg: "--panel",
  panelText: "--panel-text",
  panelMuted: "--panel-muted",
  accentBg: "--accent-bg",
  accentText: "--accent-text",
  wheelBg: "--wheel-bg",
  wheelText: "--wheel-text",
  wheelLine: "--wheel-line",
  selBg: "--sel-bg",
  selText: "--sel-text",
  resultBg: "--result-bg",
  resultText: "--result-text",
  buttonBg: "--btn-bg",
  buttonText: "--btn-text",
  focus: "--focus",
  danger: "--danger",
};

/** CSS-variabler til bruk i style på rot-elementet. */
export function tokensToCss(tokens: ThemeTokens): Record<`--${string}`, string> {
  return Object.fromEntries(
    Object.entries(CSS_NAMES).map(([key, name]) => [name, tokens[key as keyof ThemeTokens]]),
  );
}
