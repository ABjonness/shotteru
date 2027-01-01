import { useState } from "react";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { useGame } from "@/hooks/useGame";
import { ThemeProvider } from "@/components/ThemeProvider";
import SummaryDialog from "./SummaryDialog";

const START = new Date("2027-01-15T20:00:00Z").getTime();
const MIN = 60_000;
const onNewNight = vi.fn();
const onSuggest = vi.fn();
let game: ReturnType<typeof useGame>;

const Host = () => {
  const [open, setOpen] = useState(true);
  game = useGame();
  return <SummaryDialog open={open} onOpenChange={setOpen} {...{ game, onNewNight, onSuggest }} />;
};

/** hits: [navn, minutter etter start], nyeste først. */
function mount(names: string[], hits: [string, number][]) {
  localStorage.setItem("shotterud-names", JSON.stringify(names));
  localStorage.setItem("shotterud-players", JSON.stringify(names.map((name) => ({ id: name, name, paused: false }))));
  const entries = hits.map(([name, at], i) => ({
    id: `e${i}`, roundId: `r${i}`, at: START + at * MIN, playerId: name, name, outcome: "shot", drinkers: [name],
  }));
  if (hits.length) {
    localStorage.setItem("shotterud-history", JSON.stringify({ startedAt: START, spins: hits.length, entries, roster: {} }));
  }
  return render(<ThemeProvider><Host /></ThemeProvider>);
}
const card = (label: string) => screen.getByText(label).parentElement!;

beforeEach(() => {
  localStorage.clear();
  vi.clearAllMocks();
  vi.useFakeTimers({ toFake: ["Date"], now: START + 135 * MIN });
});
afterEach(() => void vi.useRealTimers());

it("viser tallene for kvelden, og varigheten står stille", () => {
  const view = mount(["Ada", "Birk", "Celine"], [["Ada", 100], ["Birk", 50], ["Ada", 10]]);
  expect(screen.getByTestId("oppsummering")).toHaveAttribute("role", "dialog");
  expect(card("Flest shots")).toHaveTextContent("Ada2 shots");
  expect(card("Færrest shots")).toHaveTextContent("Celine0 shots");
  expect(card("Lengste pause mellom treff")).toHaveTextContent("1 t 30 minAda");
  expect(card("Antall spinn")).toHaveTextContent("3");
  expect(card("Varighet")).toHaveTextContent("2 t 15 min");
  vi.setSystemTime(START + 500 * MIN);
  view.rerender(<ThemeProvider><Host /></ThemeProvider>);
  expect(card("Varighet")).toHaveTextContent("2 t 15 min");
});

it("korter ned delte plasser", () => {
  mount(["Ada", "Birk", "Celine", "Didrik", "Embla"], [["Ada", 1]]);
  expect(card("Flest shots")).toHaveTextContent("Ada1 shot");
  expect(card("Færrest shots")).toHaveTextContent("Birk, Celine, Didrik og 1 til");
  expect(card("Lengste pause mellom treff")).toHaveTextContent("Ingen trukket to ganger");
});

it("viser en enkel tekst når ingen har blitt trukket", () => {
  mount([], []);
  expect(screen.getByText(/Ingen spinn ennå/)).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Foreslå forbedring" }));
  expect(onSuggest).toHaveBeenCalledOnce();
  fireEvent.click(screen.getByRole("button", { name: "Tilbake til spillet" }));
  expect(screen.queryByRole("dialog")).toBeNull();
});

it("starter en ny kveld først etter bekreftelse, og beholder deltakerne", async () => {
  mount(["Ada", "Birk"], [["Ada", 1]]);
  const ask = () => fireEvent.click(screen.getByRole("button", { name: "Ny kveld" }));
  const answer = (name: string) => fireEvent.click(within(screen.getByRole("alertdialog")).getByRole("button", { name }));
  ask();
  answer("Avbryt");
  expect(game.state.history.spins).toBe(1);
  ask();
  await act(async () => answer("Start ny kveld"));
  expect(game.state.history).toMatchObject({ spins: 0, entries: [], startedAt: null });
  expect(game.state.players.map((p) => p.name)).toEqual(["Ada", "Birk"]);
  expect(onNewNight).toHaveBeenCalledOnce();
  expect(screen.queryByRole("dialog")).toBeNull();
});

it("lukkes med ett trykk på Esc", () => {
  mount(["Ada"], []);
  expect(screen.getByRole("dialog")).toBeInTheDocument();
  fireEvent.keyDown(document.activeElement!, { key: "Escape" });
  expect(screen.queryByRole("dialog")).toBeNull();
});
