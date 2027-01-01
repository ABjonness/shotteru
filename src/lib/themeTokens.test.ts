import { contrast, toLch } from "./contrast";
import { applyTeamColors, teams } from "./teams";
import { themes } from "./themes";
import { ThemeTokens, themeTokens, tokensToCss } from "./themeTokens";

const football = themes.find((t) => t.id === "fotballvm")!;
const cases = [
  ...themes.map((t) => [t.id, t] as const),
  ...teams.map((t) => [`fotballvm/${t.id}`, applyTeamColors(football, t)] as const),
];

const textPairs: [keyof ThemeTokens, keyof ThemeTokens][] = [
  ["panelText", "panelBg"],
  ["panelMuted", "panelBg"],
  ["panelMuted", "buttonBg"],
  ["accentText", "accentBg"],
  ["wheelText", "wheelBg"],
  ["selText", "selBg"],
  ["resultText", "resultBg"],
  ["buttonText", "buttonBg"],
  ["danger", "panelBg"],
  ["danger", "buttonBg"],
];
const linePairs: [keyof ThemeTokens, keyof ThemeTokens][] = [
  ["wheelLine", "wheelBg"],
  ["focus", "panelBg"],
  ["focus", "buttonBg"],
  ["focus", "wheelBg"],
];

it("dekker alle temaer og lag", () => {
  expect(cases).toHaveLength(34);
});

describe.each(cases)("%s", (_, theme) => {
  const tokens = themeTokens(theme);

  it("har bare ugjennomsiktige farger", () => {
    for (const value of Object.values(tokens)) expect(value).toMatch(/^#[0-9a-f]{6}$/);
  });

  it.each(textPairs)("%s på %s er minst 4,5:1", (fg, bg) => {
    expect(contrast(tokens[fg], tokens[bg])).toBeGreaterThanOrEqual(4.5);
  });

  it.each(linePairs)("%s mot %s er minst 3:1", (fg, bg) => {
    expect(contrast(tokens[fg], tokens[bg])).toBeGreaterThanOrEqual(3);
  });

  it("har ingen skarpe flater", () => {
    for (const bg of [tokens.panelBg, tokens.accentBg, tokens.wheelBg, tokens.selBg, tokens.resultBg]) {
      expect(toLch(bg).c).toBeLessThan(0.21);
    }
  });
});

it("beholder temaets farger når de er lesbare", () => {
  const tokens = themeTokens(themes.find((t) => t.id === "17mai")!);
  expect(tokens).toMatchObject({ wheelBg: "#00205b", wheelText: "#ffffff", selBg: "#ba0c2f", selText: "#ffffff" });
});

it("lager CSS-variabler for alle fargene", () => {
  const css = tokensToCss(themeTokens(themes[0]));
  expect(Object.keys(css).sort()).toEqual(
    ["--panel", "--panel-text", "--panel-muted", "--accent-bg", "--accent-text", "--wheel-bg", "--wheel-text", "--wheel-line",
      "--sel-bg", "--sel-text", "--result-bg", "--result-text", "--btn-bg", "--btn-text", "--focus", "--danger"].sort(),
  );
});
