// Farger og WCAG-kontrast. Lyshet justeres i OKLCH, så fargetonen beholdes.

type Rgb = [number, number, number];

export interface Lch {
  l: number; // 0 til 1
  c: number; // 0 til ca. 0,37
  h: number; // radianer
}

const toLinear = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const toGamma = (v: number) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);

/** Lineær RGB fra #rgb eller #rrggbb. */
function parseHex(hex: string): Rgb {
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) throw new Error(`Ugyldig farge: ${hex}`);
  const full = m[1].length === 3 ? [...m[1]].map((ch) => ch + ch).join("") : m[1];
  return [0, 2, 4].map((i) => toLinear(parseInt(full.slice(i, i + 2), 16) / 255)) as Rgb;
}

export function luminance(hex: string): number {
  const [r, g, b] = parseHex(hex);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

export function toLch(hex: string): Lch {
  const [r, g, b] = parseHex(hex);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return {
    l: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    c: Math.hypot(A, B),
    h: Math.atan2(B, A),
  };
}

function lchToRgb({ l, c, h }: Lch): Rgb {
  const A = c * Math.cos(h);
  const B = c * Math.sin(h);
  const L = (l + 0.3963377774 * A + 0.2158037573 * B) ** 3;
  const M = (l - 0.1055613458 * A - 0.0638541728 * B) ** 3;
  const S = (l - 0.0894841775 * A - 1.291485548 * B) ** 3;
  return [
    4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S,
    -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S,
    -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S,
  ];
}

/** Metningen senkes til fargen kan vises på skjermen. */
export function fromLch({ l, c, h }: Lch): string {
  const L = Math.min(1, Math.max(0, l));
  let C = c;
  let rgb = lchToRgb({ l: L, c: C, h });
  while (C > 0 && rgb.some((v) => v < -0.0005 || v > 1.0005)) {
    C = Math.max(0, C - 0.004);
    rgb = lchToRgb({ l: L, c: C, h });
  }
  const byte = (v: number) =>
    Math.round(toGamma(Math.min(1, Math.max(0, v))) * 255)
      .toString(16)
      .padStart(2, "0");
  return `#${rgb.map(byte).join("")}`;
}

/** Endrer lysheten så lite som mulig til fargen når kontrasten mot alle bakgrunnene. */
export function nudge(color: string, against: string[], min: number): string {
  const ok = (c: string) => against.every((bg) => contrast(c, bg) >= min);
  if (ok(color)) return color;
  const lch = toLch(color);
  for (let d = 0.01; d <= 1; d += 0.01) {
    for (const l of [lch.l + d, lch.l - d]) {
      if (l < 0 || l > 1) continue;
      const next = fromLch({ ...lch, l });
      if (ok(next)) return next;
    }
  }
  return against.every((bg) => contrast("#ffffff", bg) >= contrast("#000000", bg)) ? "#ffffff" : "#000000";
}
