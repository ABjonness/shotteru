import { useEffect } from "react";

/** Holder skjermen på mens active er sann. Gjør ingenting når nettleseren mangler støtte. */
export function useWakeLock(active: boolean) {
  useEffect(() => {
    if (!active || !navigator.wakeLock) return;
    let stopped = false;
    let busy = false;
    let changed = false;
    let lock: WakeLockSentinel | null = null;

    const release = (l: WakeLockSentinel | null) => void l?.release().catch(() => {});

    const acquire = async () => {
      // Nettleseren slipper låsen selv når fanen skjules.
      if (stopped || busy || document.visibilityState !== "visible" || (lock && !lock.released)) return;
      busy = true;
      changed = false;
      try {
        const next = await navigator.wakeLock.request("screen");
        if (stopped) release(next);
        else lock = next;
      } catch {
        // Avslag, for eksempel ved lite strøm. Prøves igjen når fanen blir synlig.
      }
      busy = false;
      // Fanen ble skjult eller vist mens vi ventet, så svaret kan være utdatert.
      if (changed) acquire();
    };

    const onVisibility = () => {
      changed = true;
      acquire();
    };

    acquire();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      stopped = true;
      document.removeEventListener("visibilitychange", onVisibility);
      release(lock);
    };
  }, [active]);
}
