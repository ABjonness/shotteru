import { RefObject, useEffect, useState } from "react";

const EVENTS = ["pointermove", "mousemove", "pointerdown", "touchstart", "wheel", "keydown"];

function hasVisibleFocus(container: Element | null | undefined) {
  const el = document.activeElement;
  if (!el || !container?.contains(el)) return false;
  try {
    return el.matches(":focus-visible");
  } catch {
    return true; // Eldre nettlesere uten :focus-visible.
  }
}

/**
 * Sann når ingen har rørt mus, tastatur eller skjerm på ms millisekunder.
 * Blir aldri sann mens et element i keepAwake har synlig fokus.
 */
export function useIdle(enabled: boolean, ms = 4000, keepAwake?: RefObject<Element>): boolean {
  const [idle, setIdle] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    let isIdle = false;
    let last = performance.now();
    let position = "";
    let timer: number | undefined;

    const check = () => {
      const left = last + ms - performance.now();
      if (left <= 0 && !hasVisibleFocus(keepAwake?.current)) {
        timer = undefined;
        isIdle = true;
        setIdle(true);
      } else {
        timer = window.setTimeout(check, left > 0 ? left : ms);
      }
    };

    // Bevegelse noterer bare tidspunktet. Timeren regner ut resten når den går av.
    const wake = () => {
      last = performance.now();
      if (!isIdle) return;
      isIdle = false;
      setIdle(false);
      timer = window.setTimeout(check, ms);
    };

    const onActivity = (e: Event) => {
      if (e.type.endsWith("move")) {
        // Chrome sender musehendelser også når noe endrer seg under en mus som står stille.
        const { screenX, screenY } = e as MouseEvent;
        const next = `${screenX},${screenY}`;
        const still = screenX !== undefined && next === position;
        position = next;
        if (still) return;
      }
      wake();
    };
    const onFocus = () => hasVisibleFocus(keepAwake?.current) && wake();

    timer = window.setTimeout(check, ms);
    const options = { passive: true, capture: true };
    EVENTS.forEach((e) => window.addEventListener(e, onActivity, options));
    window.addEventListener("focusin", onFocus);
    return () => {
      window.clearTimeout(timer);
      EVENTS.forEach((e) => window.removeEventListener(e, onActivity, options));
      window.removeEventListener("focusin", onFocus);
      setIdle(false);
    };
  }, [enabled, ms, keepAwake]);

  return enabled && idle;
}
