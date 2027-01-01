import { act, renderHook } from "@testing-library/react";
import { useWakeLock } from "./useWakeLock";

let visibility = "visible";
let locks: { released: boolean; release: () => Promise<void> }[] = [];
let request: ReturnType<typeof vi.fn>;

const makeLock = () => {
  const lock = { released: false, release: async () => void (lock.released = true) };
  locks.push(lock);
  return lock;
};
const held = () => locks.filter((l) => !l.released).length;
const flush = () => act(async () => void (await new Promise((r) => setTimeout(r))));
const show = (state: string) => {
  visibility = state;
  document.dispatchEvent(new Event("visibilitychange"));
};

beforeEach(() => {
  visibility = "visible";
  locks = [];
  request = vi.fn(async () => makeLock());
  Object.defineProperty(document, "visibilityState", { get: () => visibility, configurable: true });
  Object.defineProperty(navigator, "wakeLock", { value: { request }, configurable: true });
});
afterEach(() => {
  delete (navigator as unknown as Record<string, unknown>).wakeLock;
  delete (document as unknown as Record<string, unknown>).visibilityState;
});

describe("useWakeLock", () => {
  it("henter når aktiv og slipper når ikke", async () => {
    const { rerender, unmount } = renderHook(({ on }) => useWakeLock(on), { initialProps: { on: false } });
    await flush();
    expect(request).not.toHaveBeenCalled();
    rerender({ on: true });
    await flush();
    expect(held()).toBe(1);
    rerender({ on: false });
    await flush();
    expect(held()).toBe(0);
    rerender({ on: true });
    await flush();
    unmount();
    await flush();
    expect(held()).toBe(0);
  });

  it("henter på nytt når fanen blir synlig", async () => {
    renderHook(() => useWakeLock(true));
    await flush();
    locks[0].released = true; // Nettleseren slipper låsen når fanen skjules.
    show("hidden");
    await flush();
    expect(request).toHaveBeenCalledTimes(1);
    show("visible");
    show("visible");
    await flush();
    expect(held()).toBe(1);
    expect(request).toHaveBeenCalledTimes(2);
  });

  it("slipper en lås som kommer etter at den ble slått av", async () => {
    let answer = (_: unknown) => {};
    request.mockImplementation(() => new Promise((r) => (answer = r)));
    const { unmount } = renderHook(() => useWakeLock(true));
    unmount();
    answer(makeLock());
    await flush();
    expect(held()).toBe(0);
  });

  it("prøver igjen når avslaget kom mens fanen var skjult", async () => {
    let refuse = (_: unknown) => {};
    request.mockImplementationOnce(() => new Promise((_, r) => (refuse = r)));
    renderHook(() => useWakeLock(true));
    show("hidden");
    show("visible");
    refuse(new Error("skjult"));
    await flush();
    expect(held()).toBe(1);
  });

  it("slår av og på raskt uten å etterlate låser", async () => {
    const { rerender, unmount } = renderHook(({ on }) => useWakeLock(on), { initialProps: { on: true } });
    for (let i = 0; i < 9; i++) rerender({ on: i % 2 === 1 });
    rerender({ on: true });
    await flush();
    expect(held()).toBe(1);
    unmount();
    await flush();
    expect(held()).toBe(0);
  });

  it("tåler avslag og manglende støtte", async () => {
    request.mockRejectedValue(new Error("nei"));
    renderHook(() => useWakeLock(true)).unmount();
    await flush();
    delete (navigator as unknown as Record<string, unknown>).wakeLock;
    renderHook(() => useWakeLock(true)).unmount();
  });
});
