import { useLayoutEffect, useState } from "react";

export interface Stage {
  /** Bredden på skjermen i px. */
  width: number;
  /** Liggende storskjerm uten rulling. Ellers én kolonne som kan rulle. */
  wide: boolean;
  /** Scenens måleenhet i px: 19,2 ved 1920x1080. Settes også som --u på <html>. */
  u: number;
  /** Bredden på feltet med hjulene, i px. */
  wheelWidth: number;
}

// Mål i u, brukes også i src/index.css.
const PAD = 1.25;
const GAP = 1.5;
const SIDE = 29;

/** Vinduet kan være 1 px bredt et øyeblikk. Uten en nedre grense blir hjulet delt på null. */
const MIN_WIDTH = 200;

export function stageFor(screenWidth: number, height: number): Stage {
  const width = Math.max(MIN_WIDTH, screenWidth);
  const wide = width >= 900 && height >= 500 && width > height;
  const u = wide
    ? Math.min(width / 100, height / 56.25)
    : Math.min(width / 39, Math.max(10, height / 50));
  return { width, wide, u, wheelWidth: wide ? width - (2 * PAD + GAP + SIDE) * u : width - 2 * u };
}

// innerWidth vokser på mobil når innholdet er for bredt, også i øyeblikket før --u er satt. Det gjør ikke clientWidth.
const read = () => {
  const { clientWidth, clientHeight } = document.documentElement;
  return stageFor(clientWidth || window.innerWidth, clientHeight || window.innerHeight);
};

/** Følger størrelsen på vinduet. */
export function useStage(): Stage {
  const [stage, setStage] = useState(read);

  useLayoutEffect(() => {
    const update = () => setStage(read());
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  useLayoutEffect(() => {
    document.documentElement.style.setProperty("--u", `${stage.u}px`);
  }, [stage.u]);

  return stage;
}

export const fontFamily = () => getComputedStyle(document.body).fontFamily || "sans-serif";

/** Radhøyder i u. Minste rad har skrift på 28,8 px ved 1920x1080. */
const MIN_ROW = 1.78;
const MAX_ROW = 3.1;
/** En runde har opptil tre vinnere, så alle i siste runde skal synes. */
const MIN_LATEST = 3;
export const MAX_LATEST = 5;

export interface ListLayout {
  columns: 1 | 2;
  /** Antall navn som vises. Resten står som «og N til». */
  shown: number;
  latest: number;
  /** Radhøyde i u. */
  row: number;
}

/** Fordeler høyden (i u) mellom topplisten og de siste trekningene. */
export function listLayout(height: number, people: number): ListLayout {
  if (people + MIN_LATEST <= height / MIN_ROW) {
    const row = Math.min(MAX_ROW, Math.max(MIN_ROW, height / (people + MAX_LATEST)));
    const latest = Math.min(MAX_LATEST, Math.max(MIN_LATEST, Math.floor(height / row + 0.01) - people));
    return { columns: 1, shown: people, latest, row: Math.min(row, height / (people + latest)) };
  }
  const perColumn = Math.max(1, Math.floor(height / MIN_ROW) - MIN_LATEST);
  const shown = people <= perColumn * 2 ? people : perColumn * 2 - 1;
  return { columns: 2, shown, latest: MIN_LATEST, row: MIN_ROW };
}
