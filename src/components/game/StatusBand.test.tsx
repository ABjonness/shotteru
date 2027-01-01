import { act, render, screen } from "@testing-library/react";
import { createState, type GameState } from "@/lib/game";
import { playCountdownTick } from "@/lib/sounds";
import StatusBand from "./StatusBand";

vi.mock("@/lib/sounds", () => ({ playCountdownTick: vi.fn() }));
const ticks = () => vi.mocked(playCountdownTick).mock.calls.map(([s]) => s);

const START = new Date("2027-01-15T20:00:00Z").getTime();
const counting = (ms: number): GameState => ({
  ...createState(), running: true, phase: "varsler", spinAt: START + ms, deadline: START + ms,
  players: [{ id: "p1", name: "Ada", paused: false }],
});

beforeEach(() => {
  vi.useFakeTimers({ now: START });
  vi.mocked(playCountdownTick).mockClear();
});
afterEach(() => vi.useRealTimers());

it("teller ned med ett pip per sekund", () => {
  const { unmount } = render(<StatusBand state={counting(10_000)} />);
  expect(screen.getByTestId("nedtelling")).toHaveTextContent("10");
  act(() => void vi.advanceTimersByTime(6_500));
  expect(screen.getByTestId("nedtelling")).toHaveTextContent("4");
  act(() => void vi.advanceTimersByTime(3_500));
  expect(ticks()).toEqual([10, 9, 8, 7, 6, 5, 4, 3, 2, 1]);
  unmount();
  expect(vi.getTimerCount()).toBe(0);
});

it("gjentar ikke samme sekund og tar ikke igjen pip etter en skjult fane", () => {
  const state = counting(10_000);
  const { rerender } = render(<StatusBand state={state} />);
  rerender(<StatusBand state={{ ...state }} />);
  document.dispatchEvent(new Event("visibilitychange"));
  expect(ticks()).toEqual([10]);
  vi.setSystemTime(START + 7_200);
  act(() => void document.dispatchEvent(new Event("visibilitychange")));
  expect(ticks()).toEqual([10, 3]);
});

it("leser ikke opp nedtellingen, og viser ikke tiden mens spillet venter", () => {
  const { rerender } = render(<StatusBand state={counting(10_000)} />);
  const status = screen.getByRole("status");
  expect(status).toHaveTextContent("Gjør dere klare");
  expect(status).not.toContainElement(screen.getByTestId("nedtelling"));
  rerender(<StatusBand state={{ ...counting(300_000), phase: "venter" }} />);
  expect(screen.queryByTestId("nedtelling")).toBeNull();
  expect(screen.getByRole("status").textContent).not.toMatch(/\d/);
});

it("teller ikke ned når ingen er med", () => {
  render(<StatusBand state={{ ...counting(10_000), players: [] }} />);
  expect(screen.getByRole("status")).toHaveTextContent("Ingen er med ennå");
  expect(screen.queryByTestId("nedtelling")).toBeNull();
  expect(ticks()).toEqual([]);
});

it("sier fra når alle er på pause", () => {
  const players = [{ id: "p1", name: "Ada", paused: true }];
  render(<StatusBand state={{ ...createState(), players }} />);
  expect(screen.getByRole("status")).toHaveTextContent("Alle er på pause");
});
