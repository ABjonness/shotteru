import type { MouseEvent } from "react";

/** Slipper fokus etter museklikk, ellers ville mellomrom trykket på knappen en gang til. */
export const press = (action: () => void) => (e: MouseEvent<HTMLElement>) => {
  if (e.detail > 0) e.currentTarget.blur();
  action();
};
