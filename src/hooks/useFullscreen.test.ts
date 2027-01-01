import { act, renderHook } from "@testing-library/react";
import { useFullscreen } from "./useFullscreen";

// jsdom har ikke fullskjerm, så hver test legger inn det den trenger.
const set = (target: object, props: Record<string, unknown>) => {
  for (const [key, value] of Object.entries(props)) {
    Object.defineProperty(target, key, { value, configurable: true, writable: true });
    added.push([target, key]);
  }
};
const added: [object, string][] = [];
afterEach(() => {
  for (const [target, key] of added.splice(0)) delete (target as Record<string, unknown>)[key];
});
const fire = (name = "fullscreenchange") => act(() => void document.dispatchEvent(new Event(name)));
const root = document.documentElement;

describe("useFullscreen", () => {
  it("sier fra når det ikke støttes, og krasjer ikke", async () => {
    const { result } = renderHook(() => useFullscreen());
    expect(result.current).toMatchObject({ supported: false, active: false });
    await act(() => result.current.toggle());
  });

  it("er ikke støttet når nettleseren har slått det av", () => {
    set(root, { requestFullscreen: vi.fn() });
    set(document, { fullscreenEnabled: false });
    expect(renderHook(() => useFullscreen()).result.current.supported).toBe(false);
  });

  it("følger fullscreenchange, også etter Esc", async () => {
    const exit = vi.fn(async () => {});
    set(root, { requestFullscreen: vi.fn(async () => set(document, { fullscreenElement: root })) });
    set(document, { exitFullscreen: exit });
    const { result } = renderHook(() => useFullscreen());
    await act(() => result.current.toggle());
    expect(result.current.active).toBe(false);
    fire();
    expect(result.current.active).toBe(true);
    await act(() => result.current.toggle());
    expect(exit).toHaveBeenCalledOnce();
    set(document, { fullscreenElement: null });
    fire();
    expect(result.current.active).toBe(false);
  });

  it("tåler avslag", async () => {
    set(root, { requestFullscreen: vi.fn(async () => { throw new TypeError("nei"); }) });
    const { result } = renderHook(() => useFullscreen());
    await act(() => result.current.toggle());
    expect(result.current.active).toBe(false);
  });

  it("bruker webkit-prefiks", async () => {
    const request = vi.fn(() => set(document, { webkitFullscreenElement: root }));
    set(root, { webkitRequestFullscreen: request });
    const { result } = renderHook(() => useFullscreen());
    expect(result.current.supported).toBe(true);
    await act(() => result.current.toggle());
    fire("webkitfullscreenchange");
    expect(result.current.active).toBe(true);
  });
});
