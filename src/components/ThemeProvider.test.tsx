import { act, renderHook } from "@testing-library/react";
import { ThemeProvider, useTheme } from "./ThemeProvider";

const mount = () => renderHook(() => useTheme(), { wrapper: ThemeProvider });
const css = (name: string) => document.documentElement.style.getPropertyValue(name);

beforeEach(() => localStorage.clear());
afterEach(() => void vi.restoreAllMocks());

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
