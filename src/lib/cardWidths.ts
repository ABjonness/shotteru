/** Så mange kamper vises på skjermen. */
export const MAX_MATCHES = 5;

/** Luft mellom kortene, i u. */
export const GAP = 0.8;

interface Need {
  /** Bredden kortet trenger med minste og vanlig skrift, i px. */
  min: number;
  full: number;
}

const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

/**
 * Bredden på hvert kort. Et langt lagnavn får låne plass av de korte.
 * Får ikke alle plass med lesbar skrift, vises færre kamper. De viktigste står først.
 */
export function cardWidths(needs: Need[], available: number, gap: number): number[] {
  for (let n = needs.length; n > 1; n--) {
    const shown = needs.slice(0, n);
    const room = available - (n - 1) * gap;
    const even = ((available - (MAX_MATCHES - 1) * gap) / MAX_MATCHES) * n;
    const full = sum(shown.map((c) => c.full));
    const min = sum(shown.map((c) => c.min));
    if (full <= room) return shown.map((c) => c.full + Math.max(0, even - full) / n);
    if (min <= room) return shown.map((c) => c.min + ((c.full - c.min) * (room - min)) / (full - min));
  }
  return needs.slice(0, 1).map(() => available);
}
