import { useState } from "react";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { useFootballFilter } from "@/hooks/useFootballFilter";
import { useGame } from "@/hooks/useGame";
import { HOTKEYS, useHotkeys } from "@/hooks/useHotkeys";
import { useSound } from "@/hooks/useSound";
import type { MatchInfo } from "@/lib/football";
import { teams } from "@/lib/teams";
import { themes } from "@/lib/themes";
import * as sounds from "@/lib/sounds";
import SettingsPanel from "./SettingsPanel";
import { ThemeProvider, useTheme } from "./ThemeProvider";

const hotkeys = { toggle: vi.fn(), spinNow: vi.fn(), fullscreen: vi.fn(), mute: vi.fn(), settings: vi.fn() };
const onEndNight = vi.fn();
const onSuggest = vi.fn();
let game: ReturnType<typeof useGame>;
let football: ReturnType<typeof useFootballFilter>;
let themeId: string;

const Host = ({ matches = [], error }: { matches?: MatchInfo[]; error?: string }) => {
  const [open, setOpen] = useState(false);
  game = useGame();
  football = useFootballFilter();
  themeId = useTheme().theme.id;
  useHotkeys(hotkeys);
  return (
    <>
      <button aria-label="Innstillinger" onClick={() => setOpen(true)} />
      <SettingsPanel
        open={open}
        onOpenChange={setOpen}
        sound={useSound()}
        footballError={error}
        roomSection={<p>Romkort</p>}
        {...{ game, matches, football, onSuggest, onEndNight }}
      />
    </>
  );
};

const button = (name: string | RegExp) => screen.getByRole("button", { name });
const toggle = (name: string | RegExp) => screen.getByRole("switch", { name });
const slider = (name: string | RegExp) => screen.getByRole("slider", { name });
const names = () => game.state.players.map((p) => p.name);

function open(props: Parameters<typeof Host>[0] = {}) {
  render(<ThemeProvider><Host {...props} /></ThemeProvider>);
  const opener = button("Innstillinger");
  opener.focus();
  fireEvent.click(opener);
  return opener;
}
function add(text: string) {
  fireEvent.change(screen.getByLabelText("Legg til navn"), { target: { value: text } });
  fireEvent.click(button("Legg til"));
}

beforeEach(() => {
  localStorage.clear();
  vi.clearAllMocks();
});
afterEach(() => void vi.useRealTimers());

describe("dialogen", () => {
  it("har navn, holder på fokus og gir det tilbake etter Esc", async () => {
    const errors = vi.spyOn(console, "error");
    const warnings = vi.spyOn(console, "warn");
    const opener = open();
    const dialog = screen.getByRole("dialog", { name: "Innstillinger" });
    expect(dialog).toContainElement(document.activeElement as HTMLElement);
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    await waitFor(() => expect(opener).toHaveFocus());
    expect(errors).not.toHaveBeenCalled();
    expect(warnings).not.toHaveBeenCalled();
  });

  it("har deltakerne først og viser alle hurtigtastene", () => {
    open();
    expect(screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual([
      "Deltakere", "Bli med på mobil", "Spill", "Lyd", "Tema", "Hurtigtaster", "Kvelden",
    ]);
    for (const { key, text } of HOTKEYS) expect(screen.getByText(key).closest("div")).toHaveTextContent(text);
  });

  it("lukker panelet før kvelden avsluttes", () => {
    open();
    fireEvent.click(button("Avslutt kvelden"));
    expect(onEndNight).toHaveBeenCalledOnce();
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});

describe("deltakere", () => {
  it("tar flere navn med komma og linjeskift, og sier fra om dem som ikke gikk", () => {
    open();
    const long = "L".repeat(31);
    add(`Ada, Birk\nCeline\nada, ${long}`);
    expect(names()).toEqual(["Ada", "Birk", "Celine"]);
    const message = screen.getByText(/La til 3 deltakere/);
    expect(message.closest('[role="status"]')).not.toBeNull();
    expect(message).toHaveTextContent("Allerede med: ada.");
    expect(message).toHaveTextContent(`maks 30 tegn: ${long}`);
    expect(screen.getByLabelText("Legg til navn")).toHaveValue(long);
  });

  it("legger til med Enter, og lager ny linje med Shift og Enter", () => {
    open();
    const field = screen.getByLabelText("Legg til navn");
    fireEvent.change(field, { target: { value: "Ada" } });
    fireEvent.keyDown(field, { key: "Enter", shiftKey: true });
    expect(names()).toEqual([]);
    fireEvent.keyDown(field, { key: "Enter" });
    expect(names()).toEqual(["Ada"]);
    expect(field).toHaveValue("");
  });

  it("stopper på 60", () => {
    open();
    add(Array.from({ length: 62 }, (_, i) => `Gjest ${i + 1}`).join("\n"));
    expect(names()).toHaveLength(60);
    expect(screen.getByText(/Listen er full, maks 60. Ikke lagt til: Gjest 61 og Gjest 62/)).toBeInTheDocument();
    expect(screen.getByText("60 av maks 60 deltakere")).toBeInTheDocument();
  });

  it("endrer navn med Enter og avbryter med Esc uten å lukke panelet", () => {
    open();
    add("Ada, Birk");
    const edit = (value: string, key: string) => {
      fireEvent.click(button("Rediger Ada"));
      const field = screen.getByLabelText("Nytt navn for Ada");
      expect(field).toHaveFocus();
      fireEvent.change(field, { target: { value } });
      fireEvent.keyDown(field, { key });
      return field;
    };
    edit("Kari", "Escape");
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(names()).toEqual(["Ada", "Birk"]);
    expect(button("Rediger Ada")).toHaveFocus();

    fireEvent.submit(edit("birk", "x").closest("form")!);
    expect(screen.getByRole("alert")).toHaveTextContent("Navnet er allerede med.");
    fireEvent.change(screen.getByLabelText("Nytt navn for Ada"), { target: { value: "Kari" } });
    fireEvent.submit(screen.getByLabelText("Nytt navn for Ada").closest("form")!);
    expect(names()).toEqual(["Kari", "Birk"]);
    expect(button("Rediger Kari")).toHaveFocus();
  });

  it("setter en person på pause", () => {
    open();
    add("Ada, Birk");
    expect(toggle("Pause Ada")).not.toBeChecked();
    fireEvent.click(toggle("Pause Ada"));
    expect(toggle("Pause Ada")).toBeChecked();
    expect(game.state.players[0].paused).toBe(true);
    expect(screen.getByText("2 av maks 60 deltakere, 1 på pause")).toBeInTheDocument();
  });

  it("angrer en sletting med samme id, plass og pause, også for lange gamle navn", () => {
    const long = "Gammelt navn som er lengre enn tretti tegn";
    localStorage.setItem("shotterud-names", JSON.stringify(["Ada", long, "Birk"]));
    open();
    fireEvent.click(toggle(`Pause ${long}`));
    const before = game.state.players;
    fireEvent.click(button(`Slett ${long}`));
    expect(names()).toEqual(["Ada", "Birk"]);
    expect(button("Angre")).toHaveFocus();
    fireEvent.click(button("Angre"));
    expect(game.state.players).toEqual(before);
    expect(screen.queryByRole("button", { name: "Angre" })).toBeNull();
  });

  it("sier fra når slettingen ikke kan angres", () => {
    open();
    add("Ada");
    fireEvent.click(button("Slett Ada"));
    act(() => void game.addNames("ADA"));
    fireEvent.click(button("Angre"));
    expect(names()).toEqual(["ADA"]);
    expect(screen.getByText(/Fikk ikke lagt tilbake Ada/)).toBeInTheDocument();
  });

  it("fjerner angre-raden etter en stund og etterlater ingen timer", () => {
    vi.useFakeTimers({ toFake: ["setInterval", "clearInterval"] });
    open();
    add("Ada, Birk, Celine");
    fireEvent.click(button("Slett Ada"));
    fireEvent.click(button("Slett Birk"));
    expect(screen.getAllByRole("button", { name: "Angre" })).toHaveLength(1);
    expect(vi.getTimerCount()).toBe(1);
    act(() => void vi.advanceTimersByTime(8000));
    expect(button("Angre")).toHaveFocus();
    screen.getByLabelText("Legg til navn").focus();
    act(() => void vi.advanceTimersByTime(8000));
    expect(screen.queryByRole("button", { name: "Angre" })).toBeNull();
    expect(vi.getTimerCount()).toBe(0);
    fireEvent.click(button("Slett Celine"));
    fireEvent.click(button("Lukk"));
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe("spill", () => {
  const settings = () => game.state.settings;
  const set = (name: string | RegExp, value: number) => fireEvent.change(slider(name), { target: { value } });

  it("setter tid, hjul, varsel og visningstid", () => {
    open();
    expect(slider("Korteste ventetid")).toHaveAttribute("aria-valuetext", "3 minutter");
    set("Korteste ventetid", 700);
    expect(settings()).toMatchObject({ minTime: 700, maxTime: 700 });
    expect(slider("Lengste ventetid")).toHaveAttribute("aria-valuetext", "11 minutter og 40 sekunder");
    fireEvent.click(screen.getByRole("radio", { name: "2" }));
    expect(screen.getByRole("radio", { name: "2" })).toBeChecked();
    fireEvent.click(toggle("Varsel før spinn"));
    set("Hvor lenge resultatet står", 12);
    expect(settings()).toMatchObject({ maxWheels: 2, warning: false, showSeconds: 12 });
  });

  it("lar ikke siste utfall slås av, og viser andelene", () => {
    open();
    const shot = toggle("Ta en shot");
    expect(shot).toHaveAttribute("aria-disabled", "true");
    expect(shot).toHaveAccessibleDescription("Minst ett utfall må være på");
    fireEvent.click(shot);
    expect(settings().outcomes.shot.on).toBe(true);

    fireEvent.click(toggle("Drikk vann"));
    set("Vekt for «Ta en shot»", 3);
    expect(slider("Vekt for «Ta en shot»")).toHaveAttribute("aria-valuetext", "3, omtrent 75 prosent");
    expect(slider("Vekt for «Drikk vann»")).toHaveAttribute("aria-valuetext", "1, omtrent 25 prosent");
    fireEvent.click(shot);
    expect(settings().outcomes.shot).toEqual({ on: false, weight: 3 });
    expect(toggle("Drikk vann")).toHaveAttribute("aria-disabled", "true");
  });

  it("har grensene av som standard", () => {
    open();
    expect(toggle("Maks shots per person")).not.toBeChecked();
    expect(toggle("Minste tid mellom treff")).not.toBeChecked();
    fireEvent.click(toggle("Maks shots per person"));
    fireEvent.click(toggle("Minste tid mellom treff"));
    set("Antall shots", 3);
    set("Tid mellom treff", 120);
    expect(settings()).toMatchObject({ maxShots: 3, minGap: 120 });
    fireEvent.click(toggle("Maks shots per person"));
    fireEvent.click(toggle("Minste tid mellom treff"));
    expect(settings()).toMatchObject({ maxShots: null, minGap: 0 });
  });
});

it("spiller en prøve og slår av knappen når lyden er av", () => {
  const play = vi.spyOn(sounds, "playSpinStop").mockImplementation(() => {});
  open();
  fireEvent.change(slider("Volum"), { target: { value: 50 } });
  fireEvent.click(button("Prøv lyden"));
  expect(play).toHaveBeenCalledWith(themeId);
  expect(JSON.parse(localStorage.getItem("shotterud-sound")!)).toEqual({ volume: 0.5, muted: false });
  fireEvent.click(toggle("Lyd"));
  expect(button("Prøv lyden")).toBeDisabled();
});

describe("tema, lag og kamper", () => {
  const match = (id: number, status: string, score: number | null = null): MatchInfo => ({
    id, status, homeTeam: `Hjemme ${id}`, awayTeam: "Borte", homeScore: score, awayScore: score, minute: null,
    utcDate: "2027-01-15T19:00:00Z",
  });

  it("viser alle temaene og lagene med valgt tilstand", () => {
    open();
    // Ett felles oppslag, for hvert søk på rolle er tregt i jsdom.
    const labels = () => screen.getAllByRole("radio").map((radio) => radio.closest("label")!.textContent);
    const before = labels();
    for (const t of themes) expect(before.some((l) => l!.endsWith(t.name))).toBe(true);
    expect(before).not.toContain("Norge");
    expect(screen.queryByRole("heading", { name: "Fotball" })).toBeNull();
    fireEvent.click(screen.getByRole("radio", { name: "Fotball" }));
    expect(themeId).toBe("fotballvm");
    expect(labels()).toEqual(expect.arrayContaining(teams.map((t) => t.name)));
    fireEvent.click(screen.getByRole("radio", { name: "Brasil" }));
    expect(screen.getByRole("radio", { name: "Brasil" })).toBeChecked();
    expect(screen.getByText("Ingen kamper i dag.")).toBeInTheDocument();
  });

  it("starter på automatisk, og kan gå tilbake dit", () => {
    open();
    expect(screen.getByRole("radio", { name: /^Automatisk, nå / })).toBeChecked();
    fireEvent.click(screen.getByRole("radio", { name: "Pirat" }));
    expect(themeId).toBe("pirat");
    const auto = screen.getByRole("radio", { name: "Automatisk" });
    expect(auto).not.toBeChecked();
    fireEvent.click(auto);
    expect(auto).toBeChecked();
    expect(localStorage.getItem("shotterud-theme")).toBeNull();
  });

  it("lar kamper velges bort og velges igjen", () => {
    localStorage.setItem("shotterud-theme", "fotballvm");
    open({ matches: [match(1, "TIMED"), match(2, "IN_PLAY", 1)] });
    const boxes = screen.getAllByRole("checkbox");
    expect(boxes[0]).toHaveAccessibleName("Hjemme 2 mot Borte Nå, 1–1");
    boxes.forEach((box) => expect(box).toBeChecked());
    fireEvent.click(boxes[1]);
    expect(football.excluded).toEqual([1]);
    fireEvent.click(button("Velg alle"));
    expect(football.excluded).toEqual([]);
  });

  it("skiller mellom feil og ingen kamper", () => {
    localStorage.setItem("shotterud-theme", "fotballvm");
    open({ error: "Nettverksfeil" });
    expect(screen.getByText(/Fikk ikke hentet kamper/)).toBeInTheDocument();
    expect(screen.queryByText("Ingen kamper i dag.")).toBeNull();
  });
});

it("tømmer historikken bare etter bekreftelse", () => {
  open();
  const clear = vi.spyOn(game, "clearHistory");
  fireEvent.click(button("Tøm historikk"));
  fireEvent.click(within(screen.getByRole("alertdialog")).getByRole("button", { name: "Avbryt" }));
  expect(clear).not.toHaveBeenCalled();
  expect(screen.getByRole("dialog", { name: "Innstillinger" })).toBeInTheDocument();
});

it("utløser ingen hurtigtaster fra skrivefeltene", () => {
  open();
  add("Ada");
  fireEvent.click(button("Rediger Ada"));
  for (const field of screen.getAllByRole("textbox")) {
    for (const key of [" ", "s", "f", "m", "i"]) fireEvent.keyDown(field, { key });
  }
  for (const handler of Object.values(hotkeys)) expect(handler).not.toHaveBeenCalled();
});
