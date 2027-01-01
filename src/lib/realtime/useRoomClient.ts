import { useEffect, useState } from "react";
import { RoomClient, type ClientView } from "./client";
import type { Parser } from "./protocol";
import { getTransport } from "./transport";
import { browserClock } from "./types";

/** Kobler en mobilside til TV-en. topic = null betyr at lenken ikke er gyldig. */
export function useRoomClient<S extends { type: "status"; at?: number }>(topic: string | null, parse: Parser<S>) {
  const [client, setClient] = useState<RoomClient<S> | null>(null);
  const [view, setView] = useState<ClientView<S>>({ link: "kobler", status: null });

  useEffect(() => {
    if (!topic) return;
    const next = new RoomClient<S>({ transport: getTransport("mobil"), topic, parse, clock: browserClock });
    setClient(next);
    setView(next.getView());
    const unsubscribe = next.subscribe(() => setView(next.getView()));
    const visible = () => {
      if (!document.hidden) next.wake();
    };
    document.addEventListener("visibilitychange", visible);
    window.addEventListener("pageshow", visible);
    return () => {
      document.removeEventListener("visibilitychange", visible);
      window.removeEventListener("pageshow", visible);
      unsubscribe();
      next.close();
      setClient(null);
    };
  }, [topic, parse]);

  return { client, ...view };
}
