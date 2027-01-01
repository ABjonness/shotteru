import { useCallback, useMemo, useState } from "react";

const KEY = "shotterud-football";
/** Valg som er eldre enn dette, gjelder kamper som er ferdige. */
const KEEP_MS = 3 * 24 * 60 * 60 * 1000;

interface Entry {
  id: number;
  /** Når kampen ble valgt bort. */
  at: number;
}

const fresh = (list: Entry[]) => list.filter((e) => Math.abs(Date.now() - e.at) < KEEP_MS);

function read(): Entry[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    if (!Array.isArray(saved)) return [];
    return fresh(saved.filter((e) => Number.isFinite(e?.id) && Number.isFinite(e?.at)).map(({ id, at }) => ({ id, at })));
  } catch {
    return [];
  }
}

/** Kampene som ikke skal utløse spinn. Nye kamper er alltid med. */
export function useFootballFilter() {
  const [entries, setEntries] = useState(read);

  const save = useCallback((next: Entry[]) => {
    setEntries(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      // Sperret eller full lagring: valget gjelder til siden lukkes.
    }
  }, []);

  return useMemo(
    () => ({
      excluded: entries.map((e) => e.id),
      setIncluded: (matchId: number, included: boolean) => {
        const others = fresh(entries).filter((e) => e.id !== matchId);
        save(included ? others : [...others, { id: matchId, at: Date.now() }]);
      },
      includeAll: () => save([]),
    }),
    [entries, save],
  );
}
