import { useMemo, useRef } from "react";

/**
 * Radix gir bare fokus tilbake til sin egen Trigger. Disse dialogene åpnes utenfra, så vi husker selv
 * hva som hadde fokus. Ble dialogen åpnet med mus eller hurtigtast, hadde ingenting fokus, og da skal
 * ingenting få det etterpå heller. Ellers ville knappene aldri skjules, og mellomrom ville trykke på en av dem.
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
        if (from instanceof HTMLElement && from.isConnected && from !== document.body) from.focus();
      },
    }),
    [],
  );
}
