import { act, renderHook } from "@testing-library/react";
import { useReducedMotion } from "./useReducedMotion";

afterEach(() => vi.restoreAllMocks());

it("følger innstillingen og rydder etter seg", () => {
  const mql = Object.assign(new EventTarget(), { matches: true });
  const removed = vi.spyOn(mql, "removeEventListener");
  vi.spyOn(window, "matchMedia").mockReturnValue(mql as unknown as MediaQueryList);
  const { result, unmount } = renderHook(() => useReducedMotion());
  expect(result.current).toBe(true);
  mql.matches = false;
  act(() => void mql.dispatchEvent(new Event("change")));
  expect(result.current).toBe(false);
  unmount();
  expect(removed).toHaveBeenCalledOnce();
});
