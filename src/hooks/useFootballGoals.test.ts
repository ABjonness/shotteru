import { act, renderHook } from "@testing-library/react";
import type { Goal } from "@/lib/game";
import { useFootballGoals } from "./useFootballGoals";

const { invoke } = vi.hoisted(() => ({ invoke: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { functions: { invoke } } }));

const match = (home: number, away = 0) => ({
  id: 1, homeTeam: "Norge", awayTeam: "Brasil", homeScore: home, awayScore: away,
  status: "IN_PLAY", minute: 10, utcDate: "2027-01-15T19:00:00Z",
});
const answer = (home: number, away = 0) => ({ data: { matches: [match(home, away)], goals: [] }, error: null });
const flush = () => act(() => vi.advanceTimersByTimeAsync(0));
const minute = () => act(() => vi.advanceTimersByTimeAsync(60_000));

/** Svar som testen selv slipper fram. */
function deferred() {
  let resolve!: (value: unknown) => void;
  const promise = new Promise((r) => (resolve = r));
  return { promise, resolve };
}

function setup(initial: { enabled: boolean; running: boolean }) {
  const onGoals = vi.fn<(goals: Goal[]) => void>();
  const hook = renderHook((props: { enabled: boolean; running: boolean }) => useFootballGoals({ ...props, onGoals }), {
    initialProps: initial,
  });
  return { ...hook, onGoals };
}

beforeEach(() => {
  vi.useFakeTimers();
  invoke.mockReset().mockResolvedValue(answer(0));
});
afterEach(() => vi.useRealTimers());

it("henter straks, hvert minutt og straks ved Start, med bare én timer", async () => {
  const { rerender, result, unmount } = setup({ enabled: true, running: false });
  await flush();
  expect(invoke).toHaveBeenCalledTimes(1);
  expect(result.current.matches).toHaveLength(1);
  await minute();
  expect(invoke).toHaveBeenCalledTimes(2);
  await act(() => vi.advanceTimersByTimeAsync(30_000));
  rerender({ enabled: true, running: true });
  await flush();
  expect(invoke).toHaveBeenCalledTimes(3);
  expect(vi.getTimerCount()).toBe(1);
  await act(() => vi.advanceTimersByTimeAsync(59_000));
  expect(invoke).toHaveBeenCalledTimes(3);
  await act(() => vi.advanceTimersByTimeAsync(1_000));
  expect(invoke).toHaveBeenCalledTimes(4);
  unmount();
  expect(vi.getTimerCount()).toBe(0);
});

it("henter ikke når den er slått av, og glemmer kampene", async () => {
  const { rerender, result } = setup({ enabled: true, running: false });
  await flush();
  rerender({ enabled: false, running: false });
  await minute();
  expect(invoke).toHaveBeenCalledTimes(1);
  expect(result.current.matches).toEqual([]);
});

it("bruker første svar etter Start som utgangspunkt, også ved ny Start", async () => {
  const { rerender, onGoals } = setup({ enabled: true, running: false });
  await flush();
  invoke.mockResolvedValue(answer(2));
  rerender({ enabled: true, running: true });
  await flush();
  expect(onGoals).not.toHaveBeenCalled();
  invoke.mockResolvedValue(answer(3));
  await minute();
  expect(onGoals).toHaveBeenCalledTimes(1);
  expect(onGoals.mock.calls[0][0]).toHaveLength(1);

  rerender({ enabled: true, running: false });
  invoke.mockResolvedValue(answer(5));
  await minute();
  rerender({ enabled: true, running: true });
  await flush();
  expect(onGoals).toHaveBeenCalledTimes(1);
});

it("lar ikke et svar fra før Start bli utgangspunkt", async () => {
  const before = deferred();
  invoke.mockReturnValueOnce(before.promise);
  const { rerender, onGoals } = setup({ enabled: true, running: false });
  await flush();
  const after = deferred();
  invoke.mockReturnValueOnce(after.promise);
  rerender({ enabled: true, running: true });
  await flush();
  before.resolve(answer(0));
  await flush();
  after.resolve(answer(1));
  await flush();
  expect(onGoals).not.toHaveBeenCalled();
});

it("forkaster svar som kommer i feil rekkefølge", async () => {
  const { result, onGoals } = setup({ enabled: true, running: true });
  await flush();
  const slow = deferred();
  invoke.mockReturnValueOnce(slow.promise).mockResolvedValueOnce(answer(1));
  await minute();
  await minute();
  expect(onGoals).toHaveBeenCalledTimes(1);
  slow.resolve(answer(0));
  await flush();
  expect(result.current.matches[0].homeScore).toBe(1);
  invoke.mockResolvedValue(answer(1));
  await minute();
  expect(onGoals).toHaveBeenCalledTimes(1);
});

it("laster bare før det første svaret, så meldingen ikke blinker hvert minutt", async () => {
  const first = deferred();
  invoke.mockReturnValueOnce(first.promise);
  const { result } = setup({ enabled: true, running: false });
  await flush();
  expect(result.current.loading).toBe(true);
  first.resolve(answer(0));
  await flush();
  expect(result.current.loading).toBe(false);
  const second = deferred();
  invoke.mockReturnValueOnce(second.promise);
  await minute();
  expect(result.current.loading).toBe(false);
  second.resolve(answer(0));
  await flush();
});

it.each([
  ["nettverksfeil", () => Promise.reject(new Error("nett"))],
  ["feil fra Supabase", () => Promise.resolve({ data: null, error: new Error("500") })],
  ["feil i svaret", () => Promise.resolve({ data: { error: "Football API 429", matches: [], goals: [] }, error: null })],
  ["tomt svar", () => Promise.resolve({ data: null, error: null })],
])("beholder kamper og utgangspunkt ved %s", async (_, failure) => {
  const { result, onGoals } = setup({ enabled: true, running: true });
  await flush();
  invoke.mockImplementationOnce(failure);
  await minute();
  expect(result.current.error).toBe("Får ikke hentet kampene nå");
  expect(result.current.matches).toHaveLength(1);
  expect(result.current.loading).toBe(false);
  invoke.mockResolvedValue(answer(1));
  await minute();
  expect(result.current.error).toBeNull();
  expect(onGoals).toHaveBeenCalledTimes(1);
});

it("henter når fanen blir synlig igjen", async () => {
  setup({ enabled: true, running: false });
  await flush();
  act(() => void document.dispatchEvent(new Event("visibilitychange")));
  await flush();
  expect(invoke).toHaveBeenCalledTimes(2);
  expect(vi.getTimerCount()).toBe(1);
});
