// Hjulet i nettleseren: navnet under pekeren leses fra plasseringen på skjermen, ikke fra React.
import type { Page } from "@playwright/test";
import { expect, expectNoErrors, makeNames, test, type Game } from "./hjelp";

const LONG_NAMES = [
  "Alexandrine Bartholomea Lilleengen den yngste av Fjellbygda",
  "Kristofferoliverbenjaminalexandersebastian",
  "Bo",
  "Wilhelmina Marie Storhaugsmoen",
  "Wilhelmina Marie Storhaugsmyra",
  "WWWWWWWWWWWWWWWWWWWWWWWWWWWWWW",
];

interface Wheel {
  /** Navnet på stripen som dekker midten av vinduet. */
  strip: string;
  /** Navnet i den fargede kopien, som er det man faktisk ser. */
  shown: string;
  /** Hvor langt midten av navnefeltet er fra pekeren, i px. */
  offset: number;
  /** Teksten ligger inne i vinduet. */
  inside: boolean;
}

/** Leser alle hjul ut fra rektanglene på skjermen. */
const readWheels = (page: Page): Promise<Wheel[]> =>
  page.evaluate(() => {
    const mid = (el: Element) => {
      const r = el.getBoundingClientRect();
      return (r.left + r.right) / 2;
    };
    return [...document.querySelectorAll('[data-testid="hjul"]')].map((wheel) => {
      const pointer = wheel.querySelector('[data-testid="hjul-peker"]')!;
      const x = mid(pointer);
      const under = (testId: string) =>
        [...wheel.querySelectorAll<HTMLElement>(`[data-testid="${testId}"]`)].filter((el) => {
          const r = el.getBoundingClientRect();
          return x >= r.left && x <= r.right;
        }).sort((a, b) => Math.abs(mid(a) - x) - Math.abs(mid(b) - x))[0];
      const strip = under("hjul-navn");
      const shown = under("hjul-navn-vindu");
      const text = shown.firstElementChild!.getBoundingClientRect();
      const window = pointer.getBoundingClientRect();
      return {
        strip: strip.textContent!,
        shown: shown.textContent!,
        offset: Math.abs(mid(strip) - x),
        inside: text.left >= window.left && text.right <= window.right && text.top >= window.top && text.bottom <= window.bottom,
      };
    });
  });

async function expectOnWinners(page: Page, winners: string[]) {
  const wheels = await readWheels(page);
  expect(wheels.map((w) => w.strip), "navnet under pekeren").toEqual(winners);
  expect(wheels.map((w) => w.shown), "navnet i vinduet").toEqual(winners);
  for (const wheel of wheels) {
    expect(wheel.offset, "hjulet står midt på vinneren").toBeLessThan(1);
    expect(wheel.inside, "navnet holder seg inne i vinduet").toBe(true);
  }
}

/** Én runde til hjulene har stoppet. Gir vinnerne slik historikken har dem. */
async function playRound(game: Game): Promise<string[]> {
  const now = await game.untilSpin();
  await game.advanceUntil((s) => !s.spinning, 9000);
  const winners = (await game.latestDraws(now.wheels.length)).reverse();
  await expectOnWinners(game.page, winners);
  return winners;
}

for (const count of [1, 2, 3, 4, 6, 7, 11, 20, 60]) {
  for (const maxWheels of [1, 3]) {
    test(`${count} deltakere, maks ${maxWheels} hjul: pekeren står på vinneren hele visningen`, async ({ game, page, log }) => {
      await game.open({ names: makeNames(count), minTime: 15, maxTime: 15, maxWheels, seed: 500 + count });
      await game.start();
      const most = Math.min(maxWheels, count);
      let seen = 0;
      for (let round = 0; round < 25 && (round < 2 || seen < most); round++) {
        const winners = await playRound(game);
        seen = Math.max(seen, winners.length);
        const { results } = await game.untilResult();
        expect(results, "resultatet på skjermen").toEqual(winners);
        for (let second = 0; second < 6; second++) {
          await game.advance(1000);
          await expectOnWinners(page, winners);
        }
        // Visningen er over, og hjulene står der fortsatt mens spillet venter.
        await game.advance(2000);
        expect(await page.getByTestId("resultat").count()).toBe(0);
        await expectOnWinners(page, winners);
      }
      expect(seen).toBe(most);
      expectNoErrors(log);
    });
  }
}

for (const maxWheels of [1, 3]) {
  test(`veldig lange navn, maks ${maxWheels} hjul`, async ({ game, log }) => {
    await game.open({ names: LONG_NAMES, minTime: 10, maxTime: 10, maxWheels, seed: 41 });
    await game.start();
    for (let round = 0; round < 6; round++) {
      const winners = await playRound(game);
      expect((await game.untilResult()).results).toEqual(winners);
    }
    expectNoErrors(log);
  });
}

test("vinduet og stripen følger hverandre mens hjulet går", async ({ game, page }) => {
  await game.open({ names: makeNames(7), minTime: 10, maxTime: 10, maxWheels: 3, seed: 3 });
  await game.start();
  await game.untilSpin();
  const seen = new Set<string>();
  for (let i = 0; i < 40; i++) {
    await page.clock.fastForward(120);
    for (const wheel of await readWheels(page)) {
      expect(wheel.shown).toBe(wheel.strip);
      seen.add(wheel.shown);
    }
  }
  expect(seen.size, "navnene går forbi").toBeGreaterThan(4);
});

test("endret vindusstørrelse midt i et spinn", async ({ game, page, log }) => {
  await game.open({ names: makeNames(11), minTime: 10, maxTime: 10, maxWheels: 3, seed: 8 });
  await game.start();
  await game.untilSpin();
  await game.advance(2000);
  const sizes = [[1280, 720], [390, 844], [2560, 1440]];
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    await expect.poll(() => page.evaluate(() => document.documentElement.style.getPropertyValue("--u"))).toBe(
      `${width > height ? width / 100 : 10}px`,
    );
    await game.advance(700);
  }
  const { results } = await game.untilResult();
  await expectOnWinners(page, results);
  await page.setViewportSize({ width: 1366, height: 768 });
  await game.advance(500);
  await expectOnWinners(page, results);
  expect(game.spins).toHaveLength(1);
  expectNoErrors(log);
});

test("redusert bevegelse: hjulet ruller ikke, og viser vinneren når det er ferdig", async ({ game, page, log }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await game.open({ names: makeNames(6), minTime: 10, maxTime: 10, maxWheels: 1, seed: 12 });
  await game.start();
  await game.untilSpin();
  const place = () => page.locator(".s-stripe").first().evaluate((el) => (el as HTMLElement).style.transform);
  const first = await place();
  for (let i = 0; i < 4; i++) {
    await game.advance(1000);
    expect(await place()).toBe(first);
    await expect(page.getByTestId("hjul-peker")).toContainText("Trekker");
  }
  const { results } = await game.untilResult();
  await expect(page.getByText("Trekker", { exact: true })).toHaveCount(0);
  await expectOnWinners(page, results);
  expect(await page.locator("canvas").count(), "ingen konfetti").toBe(0);
  expectNoErrors(log);
});

test("skjult fane: ett spinn når fanen våkner, og hjulet er ferdig når tiden er ute", async ({ game, page }) => {
  await game.open({ names: makeNames(6), minTime: 30, maxTime: 30, maxWheels: 1, seed: 4 });
  await game.start();
  // Ett stort hopp, slik en fane som har vært skjult i ti minutter opplever det.
  await page.clock.fastForward(600_000);
  expect((await game.sample()).spinning).toBe(true);
  await page.clock.fastForward(60_000);
  await game.sample();
  expect(await game.totalShots()).toBe(1);
  await expectOnWinners(page, await game.latestDraws(1));
  await game.advance(25_000);
  expect(await game.totalShots(), "ingen spinn tas igjen").toBe(1);
});

test("vinduet blir 1 px bredt et øyeblikk, og hjulet tåler det", async ({ game, page, log }) => {
  await game.open({ names: makeNames(4) });
  for (const size of [{ width: 1, height: 1 }, { width: 1, height: 800 }, { width: 390, height: 1 }]) {
    await page.setViewportSize(size);
    await page.waitForTimeout(50);
  }
  await page.setViewportSize({ width: 1280, height: 720 });
  await expect(page.getByTestId("hjul")).toBeVisible();
  await expect(page.getByTestId("spill")).toHaveAttribute("data-oppsett", "bred");
  expectNoErrors(log);
});
