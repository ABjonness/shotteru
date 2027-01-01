import { useState } from "react";

/** MIDLERTIDIG STUBB. Erstattes av panelbyggerens versjon. */
export function useFootballFilter() {
  const [excluded, setExcluded] = useState<number[]>([]);
  return {
    excluded,
    setIncluded: (id: number, on: boolean) => setExcluded((l) => (on ? l.filter((x) => x !== id) : [...l, id])),
    includeAll: () => setExcluded([]),
  };
}
