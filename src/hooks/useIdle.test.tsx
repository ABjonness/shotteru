import { act, fireEvent, renderHook } from "@testing-library/react";
import { useIdle } from "./useIdle";

beforeEach(() => void vi.useFakeTimers());
afterEach(() => {
  vi.useRealTimers();
  document.body.innerHTML = "";
});
const wait = (ms: number) => act(() => void vi.advanceTimersByTime(ms));
const move = (screenX: number) => fireEvent.mouseMove(window, { screenX, screenY: 5 });

describe("useIdle", () => {
  it("blir sann etter fire sekunder og våkner av aktivitet", () => {
    const { result } = renderHook(() => useIdle(true));
    wait(3999);
    expect(result.current).toBe(false);
    wait(1);
    expect(result.current).toBe(true);
    for (const wake of [() => move(1), () => fireEvent.keyDown(window), () => fireEvent.wheel(window), () => fireEvent.touchStart(window)]) {
      wake();
      expect(result.current).toBe(false);
      wait(4000);
      expect(result.current).toBe(true);
    }
  });

  it("regner fra siste bevegelse, med én timer og uten nye tegninger", () => {
    let renders = 0;
    const { result } = renderHook(() => {
      renders++;
      return useIdle(true);
    });
    const before = renders;
    for (let i = 0; i < 100; i++) {
      wait(50);
      move(i);
      expect(vi.getTimerCount()).toBe(1);
    }
    expect(renders).toBe(before);
    wait(3999);
    expect(result.current).toBe(false);
    wait(1);
    expect(result.current).toBe(true);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("overser musehendelser uten bevegelse", () => {
    const { result } = renderHook(() => useIdle(true));
    move(1);
    wait(4000);
    move(1);
    expect(result.current).toBe(true);
    move(2);
    expect(result.current).toBe(false);
  });

  it("venter mens noe i knapperaden har synlig fokus", () => {
    document.body.innerHTML = "<div><button>Start</button></div>";
    const button = document.querySelector("button")!;
    const visible = vi.spyOn(button, "matches").mockReturnValue(true);
    const ref = { current: document.querySelector("div") };
    const { result } = renderHook(() => useIdle(true, 4000, ref));
    button.focus();
    wait(20000);
    expect(result.current).toBe(false);
    visible.mockReturnValue(false); // Fokus etter museklikk teller ikke.
    wait(4000);
    expect(result.current).toBe(true);
    button.blur();
    visible.mockReturnValue(true);
    act(() => button.focus());
    expect(result.current).toBe(false);
  });

  it("gjør ingenting når den er av, og rydder etter seg", () => {
    const { result, rerender, unmount } = renderHook(({ on }) => useIdle(on), { initialProps: { on: true } });
    wait(4000);
    rerender({ on: false });
    expect(result.current).toBe(false);
    expect(vi.getTimerCount()).toBe(0);
    rerender({ on: true });
    expect(result.current).toBe(false);
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});
