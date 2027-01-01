import { useMemo, useRef } from "react";

/**
 * Radix gir bare fokus tilbake til sin egen Trigger. Disse dialogene åpnes utenfra, så vi husker selv
 * hva som hadde fokus. Er det borte (eller ble hurtigtasten brukt), går fokus til innstillingsknappen.
 */
export function useReturnFocus() {
  const opener = useRef<Element | null>(null);
  return useMemo(
    () => ({
      onOpenAutoFocus: () => {
        opener.current = document.activeElement;
      },
      onCloseAutoFocus: (e: Event) => {
        e.preventDefault();
        const from = opener.current;
        const target =
          from?.isConnected && from !== document.body ? from : document.querySelector('button[aria-label="Innstillinger"]');
        (target as HTMLElement | null)?.focus();
      },
    }),
    [],
  );
}
