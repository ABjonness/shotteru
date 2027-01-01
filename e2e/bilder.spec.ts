// Skjermbilder av temaene i hver fase, til å se på, med automatisk kontroll av kontrast og rulling.
// Bildene havner i e2e/.bilder/<tema>-<bredde>-<fase>.jpg.
import path from "node:path";
import type { Page } from "@playwright/test";
import { teams } from "../src/lib/teams";
import { themes } from "../src/lib/themes";
import { expect, expectNoErrors, test, type Game, type MockMatch } from "./hjelp";

const FOLDER = path.join(import.meta.dirname, ".bilder");
const NAMES = [
  "Ada", "Birk", "Celine", "Didrik", "Embla Sofie", "Falk", "Gry", "Hauk", "Idun", "Jarle",
  "Kaja", "Loke", "Maria Therese", "Njål", "Oda", "Pål", "Runa", "Sigurd Åsmund Østbye", "Tuva", "Ylva",
];
const MATCHES: MockMatch[] = [
  { id: 1, home: "Norge", away: "Brasil", score: [1, 0], minute: 67 },
  { id: 2, home: "Nederland", away: "Sør-Korea", score: [2, 2], status: "PAUSED" },
  { id: 3, home: "Spania", away: "Japan", score: null, status: "TIMED" },
  { id: 4, home: "Elfenbenskysten", away: "England", score: null, status: "TIMED" },
  { id: 5, home: "USA", away: "Marokko", score: [0, 3], status: "FINISHED" },
];
/** Alle utfall er på, slik at resultatet viser ulike tekster. */
const SETTINGS = JSON.stringify({
  outcomes: Object.fromEntries(["shot", "del", "vann", "slipp", "alle"].map((id) => [id, { on: true, weight: id === "shot" ? 4 : 1 }])),
});

/** Romkoden er ellers tilfeldig, og bredden på den varierer. */
const room = (code: string) => ({ "shotterud-room": JSON.stringify({ code, key: "testnokkeltestnokkeltest" }) });

interface TextCheck {
  checked: number;
  errors: string[];
}

/**
 * Måler all synlig tekst mot nærmeste ugjennomsiktige bakgrunn. Flater som er delvis gjennomsiktige,
 * legges oppå hverandre. Tekst uten ugjennomsiktig flate mellom seg og et bilde eller en gradient er en feil.
 */
const checkText = (page: Page): Promise<TextCheck> =>
  page.evaluate(() => {
    type Rgba = [number, number, number, number];
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1;
    const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
    const known = new Map<string, Rgba>();
    /** Lar nettleseren tolke fargen, så rgb(), oklch() og color() gir det samme. */
    const parse = (css: string): Rgba => {
      if (!known.has(css)) {
        ctx.clearRect(0, 0, 1, 1);
        ctx.fillStyle = css;
        ctx.fillRect(0, 0, 1, 1);
        const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
        known.set(css, [r, g, b, a / 255]);
      }
      return known.get(css)!;
    };
    const over = (top: Rgba, below: Rgba): Rgba =>
      [0, 1, 2].map((i) => top[i] * top[3] + below[i] * (1 - top[3])).concat(1) as Rgba;
    const luminance = (c: Rgba) => {
      const [r, g, b] = c.map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const contrast = (a: Rgba, b: Rgba) => {
      const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
      return (hi + 0.05) / (lo + 0.05);
    };

    // Kravene gjelder ved 1920x1080. En tekst på 24 px er ikke stor i 4K.
    const scale = Math.max(1, Math.min(innerWidth / 1920, innerHeight / 1080));
    const errors = new Set<string>();
    let checked = 0;
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const text = walker.currentNode.textContent!.trim();
      const el = walker.currentNode.parentElement!;
      // Rene emojier har sine egne farger. Pynten i bakgrunnen er tegninger, også tallene på klokken.
      if (!/[\p{L}\p{N}]/u.test(text) || el.closest("style, script, noscript, .sr-only, [data-testid=temabakgrunn]")) continue;
      if (!el.checkVisibility({ visibilityProperty: true, opacityProperty: true })) continue;
      const range = document.createRange();
      range.selectNodeContents(walker.currentNode);
      const rect = range.getBoundingClientRect();
      if (!rect.width || rect.right <= 0 || rect.left >= innerWidth || rect.bottom <= 0) continue;
      checked++;

      const style = getComputedStyle(el);
      const layers: Rgba[] = [];
      let alpha = 1;
      let surface: HTMLElement | null = el;
      let problem = "";
      for (; surface; surface = surface.parentElement) {
        const s = getComputedStyle(surface);
        const color = parse(s.backgroundColor);
        if (s.backgroundImage !== "none") problem = "ligger på et bilde eller en gradient";
        if (problem) break;
        if (color[3] === 1) {
          layers.push(color);
          break;
        }
        if (color[3] > 0) layers.push(color);
        alpha *= Number(s.opacity);
      }
      // Er selve flaten gjennomsiktig, skinner det som ligger bak, gjennom både flate og tekst.
      for (let e: HTMLElement | null = surface; e && !problem; e = e.parentElement) {
        if (getComputedStyle(e).opacity !== "1") problem = `flaten er gjennomsiktig (${getComputedStyle(e).opacity})`;
      }
      const where = `«${text}» (${el.closest("[data-testid]")?.getAttribute("data-testid")}, ${el.className || el.tagName})`;
      if (!surface && !problem) problem = "har ingen ugjennomsiktig flate bak seg";
      if (!problem && !el.closest("[data-testid=hjul]")) {
        const box = surface!.getBoundingClientRect();
        let { left, right } = rect;
        // Kuttet tekst slutter der feltet slutter.
        for (let e: HTMLElement | null = el; e && e !== surface; e = e.parentElement) {
          if (getComputedStyle(e).overflowX === "visible") continue;
          const clip = e.getBoundingClientRect();
          [left, right] = [Math.max(left, clip.left), Math.min(right, clip.right)];
        }
        if (left < box.left - 1 || right > box.right + 1) problem = "går utenfor flaten sin";
      }
      if (problem) {
        errors.add(`${where} ${problem}`);
        continue;
      }
      const background = layers.reverse().reduce((below, top) => over(top, below));
      const [r, g, b, a] = parse(style.color);
      const ratio = contrast(over([r, g, b, a * alpha], background), background);
      const size = parseFloat(style.fontSize) / scale;
      const needed = size >= 24 || (size >= 18.66 && Number(style.fontWeight) >= 700) ? 3 : 4.5;
      if (ratio < needed) {
        errors.add(`${where} har kontrast ${ratio.toFixed(2)}, skal ha ${needed}: ${style.color} på rgb(${background.slice(0, 3).map(Math.round)})`);
      }
    }
    return { checked, errors: [...errors] };
  });

/** Siden og alle felt i den som kan rulle. På mobil er loddrett rulling i orden. */
const checkScroll = (page: Page, sidewaysOnly: boolean): Promise<string[]> =>
  page.evaluate((sidewaysOnly) => {
    const root = document.scrollingElement!;
    const fields = [...document.querySelectorAll("*")].filter(
      (el) => el !== root && /auto|scroll/.test(getComputedStyle(el).overflow) && el.checkVisibility(),
    );
    return [root, ...fields].flatMap((el) => {
      const name = el === root ? "siden" : (el.getAttribute("data-testid") ?? el.className);
      const sideways = el.scrollWidth > el.clientWidth + 1;
      const down = !sidewaysOnly && el.scrollHeight > el.clientHeight + 1;
      return [
        ...(sideways ? [`${name} ruller sidelengs: ${el.scrollWidth} av ${el.clientWidth}`] : []),
        ...(down ? [`${name} ruller loddrett: ${el.scrollHeight} av ${el.clientHeight}`] : []),
      ];
    });
  }, sidewaysOnly);

/** Spinner fra stoppet til en runde har tre hjul. */
async function spinThree(game: Game) {
  const { page } = game;
  for (let i = 0; i < 40; i++) {
    await page.keyboard.press("s");
    await game.advance(20);
    if ((await page.getByTestId("hjul").count()) === 3) return;
    // Forbi spinnet og så forbi resultatet.
    await page.clock.fastForward(8000);
    await game.sample();
    await page.clock.fastForward(9000);
    await game.sample();
  }
  throw new Error("Fikk aldri tre hjul");
}

interface Look {
  name: string;
  theme: string;
  team?: string;
  width: number;
  height: number;
  phases: Phase[];
  seed: number;
}
type Phase = "stoppet" | "spinn" | "resultat" | "nedtelling" | "oppsummering";
const ALL: Phase[] = ["stoppet", "spinn", "resultat", "nedtelling", "oppsummering"];

/** Går gjennom fasene, tar bilde og samler alle feil før testen feiler. */
async function look(game: Game, { name, theme, team, width, height, phases, seed }: Look) {
  const { page } = game;
  const narrow = width < 600;
  const problems: string[] = [];
  const inspect = async (phase: Phase) => {
    if (!phases.includes(phase)) return;
    // Overganger i CSS går i ekte tid.
    await expect.poll(() => page.evaluate(() => document.getAnimations().filter((a) => {
      const timing = a.effect?.getComputedTiming();
      return a.playState === "running" && timing?.iterations !== Infinity;
    }).length)).toBe(0);
    const text = await checkText(page);
    expect(text.checked, `${phase}: antall tekster som ble målt`).toBeGreaterThan(phase === "oppsummering" ? 25 : 20);
    problems.push(...text.errors.map((e) => `${phase}: ${e}`));
    problems.push(...(await checkScroll(page, narrow)).map((e) => `${phase}: ${e}`));
    await page.screenshot({
      path: path.join(FOLDER, `${name}-${width}-${phase}.jpg`), type: "jpeg", quality: 80,
      // Hele siden på mobil, bortsett fra når noe dekker skjermen.
      fullPage: narrow && phase !== "resultat" && phase !== "oppsummering",
    });
  };

  await page.setViewportSize({ width, height });
  await game.open({
    names: NAMES, minTime: 15, maxTime: 15, maxWheels: 3, theme, seed,
    storage: { "shotterud-settings": SETTINGS, ...room("K7PXQ4"), ...(team ? { "shotterud-team": team } : {}) },
  });
  await page.evaluate(() => document.fonts.ready);
  if (theme === "fotballvm") await expect(page.getByTestId("kamp")).toHaveCount(5);
  await inspect("stoppet");

  await spinThree(game);
  await game.advance(1500);
  expect((await game.sample()).spinning).toBe(true);
  await inspect("spinn");

  await game.untilResult();
  await expect(page.getByTestId("resultat-navn")).toHaveCount(3);
  // Litt ut i konfettien, der det er mest av den.
  await game.advance(500);
  await inspect("resultat");
  if (!phases.includes("nedtelling")) return expect(problems).toEqual([]);

  await game.advance(9000);
  await game.start();
  await game.advance(9000);
  await expect(page.getByTestId("nedtelling")).toBeVisible();
  await inspect("nedtelling");

  await game.openSettings();
  await page.getByRole("button", { name: "Avslutt kvelden" }).click();
  await game.advance(50);
  await expect(page.getByTestId("oppsummering")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Innstillinger" })).toHaveCount(0);
  await inspect("oppsummering");
  expect(problems).toEqual([]);
}

test.beforeEach(({ football }) => {
  football.matches = MATCHES;
});

test.describe("1920x1080", () => {
  test("alle temaene og lagene er med", () => {
    expect(themes).toHaveLength(18);
    expect(teams).toHaveLength(16);
  });

  themes.forEach((theme, i) => {
    test(`tema ${theme.id}`, async ({ game, log }) => {
      await look(game, { name: theme.id, theme: theme.id, width: 1920, height: 1080, phases: ALL, seed: 11 + i });
      expectNoErrors(log);
    });
  });

  teams.forEach((team, i) => {
    test(`lag ${team.id}`, async ({ game, log }) => {
      await look(game, {
        name: `fotballvm_${team.id}`, theme: "fotballvm", team: team.id, width: 1920, height: 1080,
        phases: ["spinn", "resultat"], seed: 51 + i,
      });
      expectNoErrors(log);
    });
  });
});

for (const [width, height] of [[1280, 720], [3840, 2160], [390, 844]]) {
  test.describe(`${width}x${height}`, () => {
    ["17mai", "sommer", "pride", "fotballvm"].forEach((theme, i) => {
      test(`tema ${theme}`, async ({ game, log }) => {
        await look(game, { name: theme, theme, width, height, phases: ALL, seed: 81 + i });
        expectNoErrors(log);
      });
    });
  });
}

for (const [width, height] of [[1280, 720], [1920, 1080], [3840, 2160], [390, 844]]) {
  test(`den bredeste romkoden får plass i kortet, ${width}x${height}`, async ({ game, page }) => {
    await page.setViewportSize({ width, height });
    await game.open({ names: NAMES, storage: room("WWWWWW") });
    await expect(page.getByTestId("romkode")).toHaveText("WWWWWW");
    expect((await checkText(page)).errors).toEqual([]);
    expect(await checkScroll(page, width < 600)).toEqual([]);
  });
}
