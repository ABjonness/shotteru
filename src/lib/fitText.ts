// Finner største skriftstørrelse der teksten får plass på én linje.

/** Bredden på teksten i px. font er en CSS-verdi som «700 56px Inter». */
export type Measure = (text: string, font: string) => number;

export interface FitOptions {
  text: string;
  /** Tilgjengelig bredde i px. */
  maxWidth: number;
  base: number;
  min: number;
  weight?: number | string;
  family?: string;
  measure?: Measure;
}

export interface FitResult {
  /** Hele px. */
  size: number;
  /** Teksten er for bred også på minste størrelse. Kutt med ellipse. */
  truncated: boolean;
}

const MAX_CACHE = 500;
const cache = new Map<string, number>();
let canvas: CanvasRenderingContext2D | null | undefined;

export const canvasMeasure: Measure = (text, font) => {
  const key = `${font}|${text}`;
  const hit = cache.get(key);
  if (hit !== undefined) return hit;
  if (canvas === undefined) canvas = document.createElement("canvas").getContext("2d");
  let width: number;
  if (canvas) {
    canvas.font = font;
    width = canvas.measureText(text).width;
  } else {
    // Uten canvas: et forsiktig anslag.
    width = text.length * parseFloat(/([\d.]+)px/.exec(font)?.[1] ?? "16") * 0.65;
  }
  if (cache.size >= MAX_CACHE) cache.delete(cache.keys().next().value!);
  cache.set(key, width);
  return width;
};

export const fitCacheSize = () => cache.size;

export function fitFont({
  text,
  maxWidth,
  base,
  min,
  weight = 400,
  family = "sans-serif",
  measure = canvasMeasure,
}: FitOptions): FitResult {
  const width = (size: number) => measure(text, `${weight} ${size}px ${family}`);
  const floor = Math.ceil(Math.min(min, base));
  const top = Math.max(floor, Math.floor(base));

  const full = width(top);
  if (full <= maxWidth) return { size: top, truncated: false };

  // Bredden er nesten proporsjonal med størrelsen. Gå ned til den faktisk passer.
  let size = Math.max(floor, Math.min(top, Math.floor((top * Math.max(0, maxWidth)) / full)));
  while (size > floor && width(size) > maxWidth) size--;
  return { size, truncated: width(size) > maxWidth };
}
