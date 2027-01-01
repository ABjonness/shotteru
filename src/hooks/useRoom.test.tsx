import { act, renderHook } from "@testing-library/react";
import { StrictMode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { guestTopic } from "@/lib/realtime/codes";
import type { Channel, ChannelStatus } from "@/lib/realtime/types";
import { useRoom, type UseRoomOptions } from "./useRoom";

interface Fake {
  topic: string;
  open: boolean;
  sent: { type: string; [k: string]: unknown }[];
  message(msg: unknown): void;
  status(s: ChannelStatus): void;
}
const channels: Fake[] = [];

vi.mock("@/lib/realtime/transport", () => ({
  getTransport: () => ({
    open(topic: string): Channel {
      const fake: Fake = { topic, open: true, sent: [], message: () => {}, status: () => {} };
      channels.push(fake);
      return {
        send: (msg) => void fake.sent.push(msg as Fake["sent"][number]),
        onMessage: (fn) => void (fake.message = fn),
        onStatus: (fn) => void (fake.status = fn),
        close: () => void (fake.open = false),
      };
    },
  }),
}));

const live = () => channels.filter((c) => c.open);
const options = (over: Partial<UseRoomOptions> = {}): UseRoomOptions => ({
  state: { phase: "stoppet", running: false, players: [] },
  muted: false,
  addGuest: vi.fn(() => ({ ok: true })),
  setPaused: vi.fn(),
  start: vi.fn(),
  stop: vi.fn(),
  spinNow: vi.fn(),
  setMuted: vi.fn(),
  ...over,
});
const render = (initial = options()) =>
  renderHook((props: UseRoomOptions) => useRoom(props), { initialProps: initial, wrapper: StrictMode });

beforeEach(() => {
  vi.useFakeTimers();
  channels.length = 0;
  localStorage.clear();
});
afterEach(() => vi.useRealTimers());

describe("useRoom", () => {
  it("har én kanal for gjester og én for fjernkontrollen, også i StrictMode, og rydder etter seg", () => {
    const { result, unmount } = render();
    expect(live()).toHaveLength(2);
    expect(result.current.joinUrl).toContain(`/bli-med/${result.current.code}`);
    act(() => live().forEach((c) => c.status("tilkoblet")));
    expect(result.current.status).toBe("tilkoblet");
    unmount();
    expect(live()).toHaveLength(0);
    act(() => void vi.advanceTimersByTime(1)); // React rydder i en egen oppgave
    expect(vi.getTimerCount()).toBe(0);
  });

  it("er bare tilkoblet når begge kanalene er det, og sier frakoblet når ingen svarer", () => {
    const { result } = render();
    expect(result.current.status).toBe("kobler");
    act(() => void vi.advanceTimersByTime(10_000));
    expect(result.current.status).toBe("frakoblet");
    act(() => live()[0].status("tilkoblet"));
    expect(result.current.status).toBe("frakoblet");
    act(() => live()[1].status("tilkoblet"));
    expect(result.current.status).toBe("tilkoblet");
    act(() => live()[0].status("frakoblet"));
    expect(result.current.status).toBe("frakoblet");
  });

  it("bruker de nyeste funksjonene, og svarer gjesten", () => {
    const { rerender } = render();
    const next = options();
    rerender(next);
    const guest = live().find((c) => c.topic.includes("gjest"));
    act(() => guest.message({ type: "bli-med", from: "avsender1", reqId: "foresporsel1", name: " Kari " }));
    expect(next.addGuest).toHaveBeenCalledWith("Kari");
    expect(guest.sent.at(-1)).toMatchObject({ type: "svar", ok: true });
  });

  it("sender ny status når spillet endrer seg", () => {
    const first = options();
    const { rerender } = render(first);
    const remote = live().find((c) => c.topic.includes("fjern"));
    act(() => remote.status("tilkoblet"));
    act(() => void vi.advanceTimersByTime(1_000));
    const before = remote.sent.length;
    rerender({ ...first, state: { ...first.state, running: true, phase: "venter" } });
    expect(remote.sent.slice(before)).toEqual([expect.objectContaining({ running: true, phase: "venter" })]);
  });

  it("bytter kode og nøkkel, og stenger de gamle kanalene", () => {
    const { result } = render();
    const old = { ...result.current };
    const before = live();
    act(() => result.current.renew());
    expect(result.current.code).not.toBe(old.code);
    expect(result.current.remoteUrl).not.toBe(old.remoteUrl);
    expect(before.every((c) => !c.open)).toBe(true);
    expect(live()).toHaveLength(2);
    expect(live().some((c) => c.topic === guestTopic(result.current.code))).toBe(true);
    expect(JSON.parse(localStorage.getItem("shotterud-room")!).code).toBe(result.current.code);
  });
});
