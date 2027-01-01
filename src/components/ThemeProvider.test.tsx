import { act, renderHook } from "@testing-library/react";
import { ThemeProvider, useTheme } from "./ThemeProvider";

const mount = () => renderHook(() => useTheme(), { wrapper: ThemeProvider });
const css = (name: string) => document.documentElement.style.getPropertyValue(name);

beforeEach(() => localStorage.clear());
afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe("automatisk tema", () => {
  beforeEach(() => void vi.useFakeTimers({ now: new Date("2027-05-16T22:00:00") }));

  it("gjelder til noen velger, og skifter mens siden står åpen", () => {
    const { result } = mount();
    expect([result.current.auto, result.current.theme.id]).toEqual([true, "var"]);
    act(() => void vi.advanceTimersByTime(8 * 3_600_000));
    expect(result.current.theme.id).toBe("17mai");
    act(() => void vi.advanceTimersByTime(24 * 3_600_000));
    expect(result.current.theme.id).toBe("var");
  });

  it("oppdateres når PC-en våkner", () => {
    const { result } = mount();
    vi.setSystemTime(new Date("2027-07-01T20:00:00"));
    act(() => void document.dispatchEvent(new Event("visibilitychange")));
    expect(result.current.theme.id).toBe("sommer");
  });

  it("lar et valgt tema stå til automatisk velges igjen", () => {
    const { result } = mount();
    act(() => result.current.setThemeById("fotballvm"));
    act(() => result.current.setTeam("norge"));
    act(() => void vi.advanceTimersByTime(12 * 3_600_000));
    expect([result.current.auto, result.current.theme.id]).toEqual([false, "fotballvm"]);
    act(() => result.current.setThemeById("auto"));
    expect([result.current.auto, result.current.theme.id, result.current.selectedTeam]).toEqual([true, "17mai", null]);
    expect(mount().result.current.auto).toBe(true);
  });

  it("gjelder også når det lagrede temaet ikke finnes", () => {
    localStorage.setItem("shotterud-theme", "finnesikke");
    expect(mount().result.current.auto).toBe(true);
  });
});

it("setter fargene på html og lagrer tema og lag", () => {
  const { result } = mount();
  act(() => result.current.setThemeById("fotballvm"));
  act(() => result.current.setTeam("brasil"));
  expect(css("--panel")).toBe(result.current.tokens.panelBg);
  expect(css("--wheel-bg")).toBe(result.current.tokens.wheelBg);
  expect(localStorage.getItem("shotterud-theme")).toBe("fotballvm");
  expect(localStorage.getItem("shotterud-team")).toBe("brasil");
  expect(mount().result.current.selectedTeam?.id).toBe("brasil");
  act(() => result.current.setThemeById("pride"));
  expect(result.current.selectedTeam).toBeNull();
  expect(localStorage.getItem("shotterud-team")).toBeNull();
});

it("virker når lagringen er sperret", () => {
  for (const method of ["getItem", "setItem", "removeItem"] as const) {
    vi.spyOn(Storage.prototype, method).mockImplementation(() => {
      throw new Error("sperret");
    });
  }
  const { result } = mount();
  act(() => result.current.setThemeById("sommer"));
  expect(result.current.theme.id).toBe("sommer");
});
