import { fireEvent, render, screen } from "@testing-library/react";
import { HOTKEYS, useHotkeys } from "./useHotkeys";

const h = { toggle: vi.fn(), spinNow: vi.fn(), fullscreen: vi.fn(), mute: vi.fn(), settings: vi.fn() };
const calls = () => Object.values(h).reduce((n, f) => n + f.mock.calls.length, 0);
beforeEach(() => Object.values(h).forEach((f) => f.mockClear()));

const App = () => {
  useHotkeys(h);
  return (
    <>
      <input aria-label="felt" />
      <textarea aria-label="felt" />
      <select aria-label="felt" />
      <div aria-label="felt" contentEditable suppressContentEditableWarning><b>tekst</b></div>
      <button aria-label="knapp"><i data-testid="ikon" /></button>
      <a aria-label="knapp" href="/">x</a>
      <span aria-label="knapp" role="slider" aria-valuenow={1} tabIndex={0} />
      <span aria-label="knapp" role="switch" aria-checked tabIndex={0} />
    </>
  );
};
const KEYS = [" ", "s", "f", "m", "i"];

describe("useHotkeys", () => {
  it("kaller riktig funksjon, også med store bokstaver", () => {
    render(<App />);
    for (const key of [" ", "S", "f", "M", "i"]) fireEvent.keyDown(document.body, { key });
    Object.values(h).forEach((f) => expect(f).toHaveBeenCalledTimes(1));
  });

  it("hindrer at mellomrom ruller siden", () => {
    render(<App />);
    expect(fireEvent.keyDown(document.body, { key: " " })).toBe(false);
    expect(fireEvent.keyDown(document.body, { key: "x" })).toBe(true);
  });

  it("er av i skrivefelt", () => {
    render(<App />);
    for (const field of [...screen.getAllByLabelText("felt"), screen.getByText("tekst")]) {
      for (const key of KEYS) expect(fireEvent.keyDown(field, { key })).toBe(true);
    }
    expect(calls()).toBe(0);
  });

  it("lar knapper og skyvere bruke mellomrom selv", () => {
    render(<App />);
    for (const el of [...screen.getAllByLabelText("knapp"), screen.getByTestId("ikon")]) {
      expect(fireEvent.keyDown(el, { key: " " })).toBe(true);
    }
    expect(h.toggle).not.toHaveBeenCalled();
    fireEvent.keyDown(screen.getAllByLabelText("knapp")[0], { key: "s" });
    expect(h.spinNow).toHaveBeenCalledOnce();
  });

  it("overser gjentak og tastekombinasjoner", () => {
    render(<App />);
    for (const mod of [{ repeat: true }, { ctrlKey: true }, { metaKey: true }, { altKey: true }]) {
      for (const key of KEYS) fireEvent.keyDown(document.body, { key, ...mod });
    }
    expect(calls()).toBe(0);
  });

  it("slutter å lytte ved avmontering", () => {
    render(<App />).unmount();
    fireEvent.keyDown(document.body, { key: "s" });
    expect(calls()).toBe(0);
  });

  it("har en komplett liste til innstillingene", () => {
    expect(HOTKEYS.map((k) => k.key)).toEqual(["Mellomrom", "S", "F", "M", "I", "Esc"]);
  });
});
