import { render, screen } from "@testing-library/react";
import { themes } from "@/lib/themes";
import ThemeBackground from "./ThemeBackground";
import ThemeBanner from "./ThemeBanner";
import ThemeScene from "./ThemeScene";
import { ThemeProvider } from "./ThemeProvider";

const show = (id: string, ui: React.ReactNode) => {
  localStorage.setItem("shotterud-theme", id);
  return render(<ThemeProvider>{ui}</ThemeProvider>);
};
const floating = () => [...screen.getByTestId("temabakgrunn").querySelectorAll<HTMLElement>("span")];
afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});

describe.each(themes.map((t) => t.id))("pynt for %s", (id) => {
  it("har få elementer og animerer bare transform og opacity", () => {
    show(id, <ThemeBackground />);
    expect(floating().length).toBeGreaterThan(0);
    expect(floating().length).toBeLessThanOrEqual(14);
    const css = screen.getByTestId("temabakgrunn").querySelector("style")!.textContent!;
    const props = [...css.matchAll(/([a-z-]+):/g)].map((m) => m[1]);
    expect(new Set(props)).toEqual(new Set(["transform", "opacity"]));
    // Navnet i animasjonen må finnes i stilarket.
    expect(css).toContain(`@keyframes ${floating()[0].style.animation.split(" ")[0]} `);
  });

  it("har et landskap uten tekst som ikke tar plass for skjermlesere", () => {
    render(<ThemeScene themeId={id} className="" />);
    const scene = screen.getByTestId("temascene");
    expect(scene).toHaveAttribute("aria-hidden", "true");
    expect(scene.textContent).toBe("");
    expect(scene.querySelectorAll("svg > *").length).toBeGreaterThan(5);
    expect(scene.innerHTML).not.toMatch(/NaN|undefined/);
  });

  it("har et banner som ligger fast bak alt og ikke tar imot trykk", () => {
    show(id, <ThemeBanner />);
    const banner = screen.getByTestId("temabanner");
    expect(banner).toHaveClass("fixed", "overflow-hidden", "pointer-events-none");
    expect(banner).toHaveAttribute("aria-hidden", "true");
  });
});

it("stopper bevegelsen med paused uten å lage elementene på nytt", () => {
  const { rerender } = show("jul", <ThemeBackground />);
  const first = floating()[0];
  const left = first.style.left;
  expect(first.style.animationPlayState).toBe("running");
  rerender(<ThemeProvider><ThemeBackground paused /></ThemeProvider>);
  expect(floating()[0]).toBe(first);
  expect(first.style.left).toBe(left);
  for (const el of floating()) expect(el.style.animationPlayState).toBe("paused");
});

it("står stille ved prefers-reduced-motion", () => {
  vi.spyOn(window, "matchMedia").mockReturnValue({ matches: true } as MediaQueryList);
  show("disco", <ThemeBackground />);
  for (const el of floating()) expect(el.style.animation).toBe("");
  expect(screen.getByTestId("temabakgrunn").querySelector("style")).toBeNull();
});
