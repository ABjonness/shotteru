import { act, renderHook } from "@testing-library/react";
import { useFootballFilter } from "./useFootballFilter";

const KEY = "shotterud-football";
const DAY = 86_400_000;
const mount = () => renderHook(() => useFootballFilter());

beforeEach(() => localStorage.clear());
afterEach(() => void vi.useRealTimers());

it("husker kampene som er valgt bort", () => {
  const { result } = mount();
  expect(result.current.excluded).toEqual([]);
  act(() => result.current.setIncluded(1, false));
  act(() => result.current.setIncluded(2, false));
  act(() => result.current.setIncluded(2, false));
  act(() => result.current.setIncluded(1, true));
  expect(result.current.excluded).toEqual([2]);
  expect(mount().result.current.excluded).toEqual([2]);
  act(() => result.current.includeAll());
  expect(mount().result.current.excluded).toEqual([]);
});

it("rydder gamle kamper, både ved lesing og skriving", () => {
  vi.useFakeTimers({ toFake: ["Date"] });
  const { result } = mount();
  act(() => result.current.setIncluded(1, false));
  vi.setSystemTime(Date.now() + 4 * DAY);
  expect(mount().result.current.excluded).toEqual([]);
  act(() => result.current.setIncluded(2, false));
  expect(JSON.parse(localStorage.getItem(KEY)!)).toHaveLength(1);
});

it.each(["{", "null", "7", '[null,1,{"id":"x"},{"id":1}]'])("tåler ødelagte data: %s", (raw) => {
  localStorage.setItem(KEY, raw);
  expect(mount().result.current.excluded).toEqual([]);
});
