import { useCallback, useEffect, useRef, useState } from "react";
import type { GameState } from "@/lib/game/types";
import { joinUrl, loadRoom, newRoom, remoteUrl, saveRoom } from "@/lib/realtime/codes";
import type { HostActions, HostSnapshot } from "@/lib/realtime/host";
import { RoomServer } from "@/lib/realtime/server";
import { getTransport } from "@/lib/realtime/transport";
import { browserClock, type ChannelStatus } from "@/lib/realtime/types";

export type RoomStatus = "kobler" | ChannelStatus;

export interface UseRoomOptions extends HostActions {
  state: Pick<GameState, "phase" | "running" | "players">;
  muted: boolean;
  /** Gir mobilene samme farger som TV-en. */
  themeId?: string | null;
  teamId?: string | null;
}

export interface UseRoomResult {
  code: string;
  joinUrl: string;
  /** Hemmelig. Skal bare vises i innstillingene. */
  remoteUrl: string;
  status: RoomStatus;
  /** Lager ny kode og nøkkel. Alle gamle lenker slutter å virke. */
  renew(): void;
}

/** TV-ens rom for mobilene. Spillet går som normalt også når status er «frakoblet». */
export function useRoom(options: UseRoomOptions): UseRoomResult {
  const [room, setRoom] = useState(loadRoom);
  const [status, setStatus] = useState<RoomStatus>("kobler");
  const latest = useRef(options);
  const server = useRef<RoomServer | null>(null);

  const { state, muted, themeId, teamId } = options;
  useEffect(() => {
    latest.current = options;
  });

  useEffect(() => {
    let open = true;
    const snapshot = (): HostSnapshot => {
      const { state, muted, themeId = null, teamId = null } = latest.current;
      return { phase: state.phase, running: state.running, players: state.players, muted, themeId, teamId };
    };
    setStatus("kobler");
    const next = new RoomServer({
      transport: getTransport("tv"),
      clock: browserClock,
      room,
      snapshot,
      actions: {
        addGuest: (name) => latest.current.addGuest(name),
        setPaused: (id, paused) => latest.current.setPaused(id, paused),
        start: () => latest.current.start(),
        stop: () => latest.current.stop(),
        spinNow: () => latest.current.spinNow(),
        setMuted: (value) => latest.current.setMuted(value),
      },
      onStatus: (value) => open && setStatus(value),
    });
    server.current = next;
    // Etter en stund uten svar er det ærligere å si frakoblet enn at den kobler til.
    const timer = window.setTimeout(() => setStatus((s) => (s === "kobler" ? "frakoblet" : s)), 10_000);
    return () => {
      open = false;
      window.clearTimeout(timer);
      server.current = null;
      next.close();
    };
  }, [room]);

  useEffect(() => {
    server.current?.changed();
  }, [state.phase, state.running, state.players, muted, themeId, teamId]);

  const renew = useCallback(() => {
    const next = newRoom();
    saveRoom(next);
    setRoom(next);
  }, []);

  return { code: room.code, joinUrl: joinUrl(room.code), remoteUrl: remoteUrl(room.key), status, renew };
}
