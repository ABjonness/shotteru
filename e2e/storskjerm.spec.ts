// Størrelser, plass og ro på storskjerm (B1, B2, B4, B6, B7, B9) og det scenen viser ellers.
import type { Page } from "@playwright/test";
import { expect, expectNoErrors, makeNames, START_TIME, test, type Game, type MockMatch } from "./hjelp";

const SIZES = [[1280, 720], [1366, 768], [1920, 1080], [2560, 1440], [3840, 2160]] as const;

const MATCHES: MockMatch[] = [
  { id: 1, home: "Norge", away: "Brasil", score: [1, 0], minute: 67 },
  { id: 2, home: "Nederland", away: "Sør-Korea", score: [2, 2], status: "PAUSED" },
  { id: 3, home: "Spania", away: "Japan", score: null, status: "TIMED" },
  { id: 4, home: "Elfenbenskysten", away: "England", score: null, status: "TIMED" },
  { id: 5, home: "USA", away: "Marokko", score: [0, 3], status: "FINISHED" },
  { id: 6, home: "Portugal", away: "Italia", score: [0, 1], status: "FINISHED", utcDate: "2027-01-14T19:00:00Z" },
];

const fontSize = (page: Page, selector: string) =>
  page.locator(selector).first().evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
/** Skriften på navnene som vises i vinduene. */
const wheelFont = (page: Page) =>
  page.locator('[data-testid="hjul-navn"] > span').evaluateAll((els) => Math.min(...els.map((el) => parseFloat(getComputedStyle(el).fontSize))));

/** Spinner til en runde har ønsket antall hjul. Spillet må være stoppet. */
async function spinWith(game: Game, wheels: number) {
  for (let i = 0; i < 40; i++) {
    await game.page.keyboard.press("s");
    await game.advance(100);
    if ((await game.page.getByTestId("hjul").count()) === wheels) return;
    await game.advance(17_000);
  }
  throw new Error(`Fikk aldri ${wheels} hjul`);
}

/** Finner rulling, tekst utenfor skjermen, kuttet tekst og tekst som ligger oppå annen tekst. */
const layoutErrors = (page: Page): Promise<string[]> =>
  page.evaluate(() => {
    const errors: string[] = [];
    const root = document.scrollingElement!;
    if (root.scrollWidth > innerWidth || root.scrollHeight > innerHeight) {
      errors.push(`siden ruller: ${root.scrollWidth}x${root.scrollHeight}`);
    }
    const scene = document.querySelector<HTMLElement>('[data-testid="spill"]')!;
    const over = scene.querySelector<HTMLElement>(".s-over");
    const texts: { text: string; rect: DOMRect }[] = [];
    const walker = document.createTreeWalker(scene, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      const el = node.parentElement!;
      // Navnene på stripen går med vilje ut av hjulet og prøves i e2e/hjul.spec.ts.
      if (!node.textContent!.trim() || el.closest("style, .sr-only, [data-testid=hjul]")) continue;
      // Resultatet og målvarselet dekker det som ligger under.
      if (over && !over.contains(el) && !el.closest("header")) continue;
      if (!el.checkVisibility({ visibilityProperty: true, opacityProperty: true })) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      const rect = range.getBoundingClientRect();
      const text = node.textContent!.trim();
      texts.push({ text, rect });
      if (rect.left < 0 || rect.top < 0 || rect.right > innerWidth + 0.5 || rect.bottom > innerHeight + 0.5) {
        errors.push(`utenfor skjermen: ${text}`);
      }
      for (let box: HTMLElement | null = el; box && box !== scene; box = box.parentElement) {
        if (getComputedStyle(box).overflow !== "visible" && (box.scrollWidth > box.clientWidth + 1 || box.scrollHeight > box.clientHeight + 1)) {
          errors.push(`kuttet: ${text}`);
          break;
        }
      }
    }
    // Linjehøyden gir litt luft over og under bokstavene. Den får overlappe.
    const slack = innerHeight * 0.006;
    texts.forEach((a, i) =>
      texts.slice(i + 1).forEach((b) => {
        const x = Math.min(a.rect.right, b.rect.right) - Math.max(a.rect.left, b.rect.left);
        const y = Math.min(a.rect.bottom, b.rect.bottom) - Math.max(a.rect.top, b.rect.top);
        if (x > 1 && y > slack) errors.push(`overlapper: ${a.text} og ${b.text}`);
      }),
    );
    // Feltene holder seg inne i hverandre.
    for (const el of scene.querySelectorAll<HTMLElement>(".s-hjul, .s-kamp, .s-rad, .s-knapp, .s-status")) {
      const r = el.getBoundingClientRect();
      if (r.left < 0 || r.top < 0 || r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5) errors.push(`felt utenfor: ${el.className}`);
    }
    const wheels = [...scene.querySelectorAll(".s-hjul")].map((el) => el.getBoundingClientRect());
    const below = scene.querySelector(".s-kamper")?.getBoundingClientRect().top ?? innerHeight;
    const above = scene.querySelector(".s-status")!.getBoundingClientRect().bottom;
    if (wheels[0] && (wheels[0].top < above || wheels.at(-1)!.bottom > below)) errors.push("hjulene går utenfor feltet sitt");
    return errors;
  });

test.describe("B1: størrelser", () => {
  for (const [width, height, scale] of [[1920, 1080, 1], [3840, 2160, 2]] as const) {
    test(`${width}x${height}`, async ({ game, page }) => {
      await page.setViewportSize({ width, height });
      await game.open({ names: makeNames(20), minTime: 20, maxTime: 20, maxWheels: 3, seed: 2 });
      expect(await fontSize(page, '[data-testid="status"]')).toBeGreaterThanOrEqual(36 * scale);
      expect(await fontSize(page, '[data-testid="toppliste-rad"] > span')).toBeGreaterThanOrEqual(28 * scale);
      const wheel = (await page.getByTestId("hjul").first().boundingBox())!;
      expect(wheel.width).toBeGreaterThanOrEqual(width * 0.65);

      await game.start();
      await game.advance(13_000);
      expect(await fontSize(page, '[data-testid="nedtelling"]')).toBeGreaterThanOrEqual(36 * scale);
      await game.stop();

      for (const [wheels, name, winner] of [[1, 56, 120], [2, 44, 120], [3, 44, 72]]) {
        await spinWith(game, wheels);
        expect(await wheelFont(page), `navn på ${wheels} hjul`).toBeGreaterThanOrEqual(name * scale);
        await game.untilResult();
        expect(await fontSize(page, '[data-testid="resultat-navn"]'), `vinner av ${wheels}`).toBeGreaterThanOrEqual(winner * scale);
        expect(await fontSize(page, '[data-testid="siste-trekning"] > span')).toBeGreaterThanOrEqual(28 * scale);
        await game.advance(10_000);
      }
    });
  }
});

test.describe("B2: alt får plass", () => {
  for (const [width, height] of SIZES) {
    for (const theme of ["17mai", "fotballvm"]) {
      test(`${width}x${height}, ${theme}, tre hjul og 20 deltakere`, async ({ game, page, football, log }) => {
        football.matches = MATCHES;
        await page.setViewportSize({ width, height });
        await game.open({ names: makeNames(20), minTime: 20, maxTime: 20, maxWheels: 3, theme, seed: 6 });
        if (theme === "fotballvm") {
          await expect(page.getByTestId("kamp")).toHaveCount(5);
          await expect(page.getByTestId("kamp").first()).toContainText("Norge");
        }
        const check = async (phase: string) => {
          await expect(page.getByTestId("toppliste-rad")).toHaveCount(20);
          expect(await layoutErrors(page), phase).toEqual([]);
        };
        await check("stoppet");
        await spinWith(game, 3);
        await game.advance(1000);
        await check("spinner");
        await game.advanceUntil((s) => !s.spinning, 9000);
        await check("hjulene har stoppet");
        await game.untilResult();
        // Overlegget glir inn på et drøyt tredels sekund i ekte tid.
        await page.waitForTimeout(450);
        await check("resultat");
        await game.advance(9000);
        await game.start();
        await game.advance(2000);
        await check("venter med tre hjul");
        await game.advance(11_000);
        await check("nedtelling med tre hjul");
        expectNoErrors(log);
      });
    }
  }

  test("målvarselet får plass", async ({ game, page, football }) => {
    football.matches = MATCHES;
    await game.open({ names: makeNames(20), minTime: 1800, maxTime: 1800, theme: "fotballvm" });
    await game.start();
    await game.untilPoll();
    football.matches = [{ ...MATCHES[0], score: [2, 0], scorers: [
      { team: "Norge", player: "Spiller En", minute: 12 }, { team: "Norge", player: "Spiller To", minute: 68 },
    ] }, ...MATCHES.slice(1)];
    await game.untilPoll();
    await game.advance(500);
    const goal = page.getByTestId("mål");
    await expect(goal).toContainText("Norge 2–0 Brasil");
    await expect(goal).toContainText("Spiller To, 68. minutt");
    await expect(page.getByTestId("status")).toHaveText("Mål for Norge");
    await page.waitForTimeout(450);
    expect(await layoutErrors(page)).toEqual([]);
  });

  test("60 deltakere: de med flest shots synes, resten telles", async ({ game, page }) => {
    await game.open({ names: makeNames(60), maxWheels: 3 });
    for (let i = 0; i < 3; i++) {
      await page.keyboard.press("s");
      await game.advance(17_000);
    }
    const shown = await page.getByTestId("toppliste-rad").count();
    expect(shown).toBeGreaterThanOrEqual(20);
    await expect(page.getByTestId("toppliste")).toContainText(`og ${60 - shown} til`);
    expect(await game.totalShots()).toBe((await game.storedHistoryTimes()).length);
    expect(await layoutErrors(page)).toEqual([]);
  });
});

test("B4: hjulet står i ro når listen vokser og gjennom alle faser", async ({ game, page }) => {
  await game.open({ names: makeNames(12), minTime: 20, maxTime: 20, maxWheels: 1, seed: 2 });
  const place = () => page.getByTestId("hjul").boundingBox();
  const before = await place();
  await game.start();
  for (let i = 0; i < 90; i++) {
    await game.advance(1000);
    expect(await place()).toEqual(before);
  }
  expect(game.spins.length).toBeGreaterThanOrEqual(2);
  await game.stop();
  expect(await place()).toEqual(before);
});

test("B6: navn på 30 tegn holder seg i feltene sine", async ({ game, page }) => {
  test.setTimeout(180_000); // Mange spinn. Tar lang tid på en treg maskin.
  const names = [
    "WWWWWWWWWWWWWWWWWWWWWWWWWWWWWW", "Wilhelmina Marie Storhaugsmoen", "Øystein Ærlig Åsmundsen Østbye",
    "WaWWeWWiWWoWWaWWeWWiWWoWWaWWeW",
  ];
  for (const name of names) expect(name).toHaveLength(30);
  for (const [width, height] of [[1920, 1080], [1280, 720], [390, 844]]) {
    await page.setViewportSize({ width, height });
    if (width === 1920) await game.open({ names, maxWheels: 3, seed: 5 });
    for (const wheels of [1, 2, 3]) {
      await spinWith(game, wheels);
      const now = await game.untilResult();
      await page.waitForTimeout(450);
      const outside = await page.evaluate(() => {
        const inside = (el: Element, box: Element) => {
          const [a, b] = [el.getBoundingClientRect(), box.getBoundingClientRect()];
          return a.left >= b.left - 0.5 && a.right <= b.right + 0.5 && a.top >= b.top - 0.5 && a.bottom <= b.bottom + 0.5;
        };
        const pairs: [string, string][] = [
          ['[data-testid="resultat-navn"]', '[data-testid="resultat"]'],
          ['[data-testid="resultat-utfall"]', '[data-testid="resultat"]'],
          ['[data-testid="toppliste-rad"] > span', ".s-liste"],
          ['[data-testid="siste-trekning"] > *', ".s-liste"],
          ['[data-testid="hjul-navn"] > span', '[data-testid="hjul-navn"]'],
          ['[data-testid="hjul-navn-vindu"] > span', '[data-testid="hjul-navn-vindu"]'],
        ];
        return pairs.flatMap(([item, box]) =>
          [...document.querySelectorAll(item)].filter((el) => !inside(el, el.closest(box)!)).map((el) => `${item}: ${el.textContent}`),
        );
      });
      expect(outside, `${width}x${height}, ${wheels} hjul`).toEqual([]);
      // Vanlige navn på 30 tegn vises i sin helhet på hjulet på storskjerm.
      if (width > 1000) {
        const cut = await page.locator('[data-testid="hjul-navn"] > span').evaluateAll((els) =>
          els.filter((el) => el.scrollWidth > el.clientWidth + 1).map((el) => el.textContent),
        );
        expect(cut).not.toContain(names[1]);
        expect(cut).not.toContain(names[2]);
      }
      expect(now.results).toHaveLength(wheels);
      await game.advance(10_000);
    }
  }
});

test.describe("B7: rolig skjerm", () => {
  const look = (page: Page) =>
    page.evaluate(() => ({
      cursor: getComputedStyle(document.querySelector('[data-testid="spill"]')!).cursor,
      buttons: getComputedStyle(document.querySelector(".s-knapper")!).visibility,
    }));
  const HIDDEN = { cursor: "none", buttons: "hidden" };
  const SHOWN = { cursor: "auto", buttons: "visible" };

  test("knapper og musepeker skjules etter 4 sekunder og kommer tilbake", async ({ game, page }) => {
    await game.open({ names: makeNames(4), minTime: 1800, maxTime: 1800 });
    await game.advance(6000);
    expect(await look(page), "stoppet spill").toEqual(SHOWN);
    await game.start();
    await game.advance(3000);
    expect(await look(page)).toEqual(SHOWN);
    await game.advance(1500);
    await expect.poll(() => look(page)).toEqual(HIDDEN);

    await page.mouse.move(700, 700);
    await expect.poll(() => look(page)).toEqual(SHOWN);
    await game.advance(4500);
    await expect.poll(() => look(page)).toEqual(HIDDEN);

    await page.keyboard.press("Tab");
    await expect.poll(() => look(page)).toEqual(SHOWN);
    await page.keyboard.press("Tab");
    await expect(page.locator(".s-knapper :focus")).toHaveCount(1);
    await game.advance(20_000);
    expect(await look(page), "fokus på en knapp holder dem framme").toEqual(SHOWN);
  });

  test("blir ikke skjult mens innstillingene er åpne", async ({ game, page }) => {
    await game.open({ names: makeNames(4), minTime: 1800, maxTime: 1800 });
    await game.start();
    await page.keyboard.press("i");
    await expect(page.getByRole("dialog")).toBeVisible();
    await game.advance(10_000);
    expect(await look(page)).toEqual(SHOWN);
  });
});

test("B9: 200 spinn gir ikke flere noder eller timere", async ({ game, page, log }) => {
  test.setTimeout(180_000); // Mange spinn. Tar lang tid på en treg maskin.
  await game.open({ names: makeNames(20), maxWheels: 3, theme: "fotballvm", seed: 9 });
  await page.evaluate(() => {
    const live = new Set<string>();
    (window as unknown as { __live: Set<string> }).__live = live;
    const w = window as unknown as Record<string, (...args: unknown[]) => unknown>;
    for (const [set, clear, once] of [
      ["setTimeout", "clearTimeout", true], ["setInterval", "clearInterval", false],
      ["requestAnimationFrame", "cancelAnimationFrame", true],
    ] as const) {
      const [realSet, realClear] = [w[set].bind(window), w[clear].bind(window)];
      w[set] = (fn, ...rest) => {
        const id = realSet((...args: unknown[]) => {
          if (once) live.delete(`${set}${id}`);
          (fn as (...a: unknown[]) => void)(...args);
        }, ...rest);
        live.add(`${set}${id}`);
        return id;
      };
      w[clear] = (id) => {
        live.delete(`${set}${id}`);
        return realClear(id);
      };
    }
  });
  const spin = async () => {
    await page.keyboard.press("s");
    // Hjul, varighet på resultatet, og 15 sekunder til for fotballhendelsen.
    for (const ms of [500, 3000, 5000, 2000, 7000, 16_000]) await page.clock.fastForward(ms);
  };
  const count = () =>
    page.evaluate(() => ({
      nodes: document.querySelectorAll("*").length,
      timers: (window as unknown as { __live: Set<string> }).__live.size,
    }));
  for (let i = 0; i < 20; i++) await spin();
  // Antall hjul er tilfeldig. Mål med ett hjul begge gangene.
  const settle = async () => {
    for (let i = 0; i < 30; i++) {
      await spin();
      if ((await page.getByTestId("hjul").count()) === 1) return count();
    }
    throw new Error("Fikk aldri ett hjul");
  };
  const before = await settle();
  for (let i = 0; i < 180; i++) await spin();
  const after = await settle();
  expect(new Set(await game.storedHistoryTimes()).size).toBeGreaterThan(200);
  expect(after.nodes).toBe(before.nodes);
  expect(after.timers).toBeLessThanOrEqual(before.timers);
  // Supabase-klienten har en egen timer for innlogging, og romkoblingen har én for status eller nytt forsøk.
  expect(after.timers, "kamper, Supabase og rommet").toBeLessThanOrEqual(3);
  expectNoErrors(log);
});

test.describe("scenen ellers", () => {
  test("mellomrom etter museklikk på en knapp starter og stopper spillet", async ({ game, page }) => {
    await game.open({ names: makeNames(4), minTime: 1800, maxTime: 1800 });
    const running = () => page.getByTestId("spill").getAttribute("data-running");
    await game.press(page.getByRole("button", { name: "Lyd av" }));
    await expect(page.getByRole("button", { name: "Lyd på" })).toBeVisible();
    await page.keyboard.press(" ");
    await expect.poll(running).toBe("true");
    await expect(page.getByRole("button", { name: "Lyd på" }), "lyden er ikke rørt").toBeVisible();
    await game.stop();
    await page.keyboard.press(" ");
    await expect.poll(running).toBe("true");
  });

  test("ingen deltakere: meldingen har en knapp til innstillingene", async ({ game, page }) => {
    await game.open({ names: [] });
    await expect(page.getByText("Legg til dem som skal være med")).toBeVisible();
    await game.press(page.getByRole("button", { name: "Legg til deltakere" }));
    await expect(page.getByRole("dialog")).toBeVisible();
  });

  test("ingen å trekke: meldingen vises, og spillet går videre", async ({ game, page, log }) => {
    const storage = { "shotterud-settings": JSON.stringify({ maxShots: 1 }) };
    await game.open({ names: ["Ada"], minTime: 20, maxTime: 20, storage });
    await game.start();
    await game.untilSpin();
    await game.untilResult();
    const empty = await game.advanceUntil((s) => s.status === "Ingen å trekke nå", 40_000);
    expect(empty, "meldingen kom aldri").not.toBeNull();
    expect(await game.advanceUntil((s) => s.status === "Gjør dere klare", 30_000), "spillet planlegger neste").not.toBeNull();
    expect(await game.totalShots()).toBe(1);
    await expect(page.getByTestId("resultat")).toHaveCount(0);
    expectNoErrors(log);
  });

  test("statusen røper ikke tiden før nedtellingen", async ({ game, page }) => {
    await game.open({ names: makeNames(4), minTime: 60, maxTime: 60 });
    await game.start();
    for (let i = 0; i < 48; i++) {
      await game.advance(1000);
      await expect(page.getByTestId("status")).toHaveText("Hjulet kan gå når som helst");
      await expect(page.getByTestId("nedtelling")).toHaveCount(0);
    }
    await game.advance(3000);
    await expect(page.getByTestId("nedtelling")).toHaveText(/^\d+$/);
  });

  test("fotball: melding når det ikke er kamper og når data mangler", async ({ game, page, football, log }) => {
    await game.open({ names: makeNames(4), theme: "fotballvm" });
    await expect(page.getByTestId("kamper")).toContainText("Ingen kamper i dag");
    football.matches = MATCHES;
    await game.untilPoll();
    await expect(page.getByTestId("kamp")).toHaveCount(5);
    football.error = "Football API 429";
    await game.untilPoll();
    await expect(page.getByTestId("kamper")).toContainText("Får ikke hentet kampene nå");
    await expect(page.getByTestId("kamp"), "kampene beholdes").toHaveCount(5);
    expectNoErrors(log);
  });

  test("E3: 390x844 har én linje øverst, store trykkflater og ingen sideveis rulling", async ({ game, page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await game.open({ names: makeNames(20), maxWheels: 3 });
    const boxes = await page.locator(".s-logo, .s-knapper button").evaluateAll((els) =>
      els.map((el) => {
        const r = el.getBoundingClientRect();
        return { button: el.tagName === "BUTTON", left: r.left, right: r.right, middle: (r.top + r.bottom) / 2, w: r.width, h: r.height };
      }),
    );
    expect(boxes.length).toBeGreaterThanOrEqual(5);
    boxes.forEach((box, i) => {
      expect(Math.abs(box.middle - boxes[0].middle), "på samme linje").toBeLessThan(4);
      expect(box.right).toBeLessThanOrEqual(390);
      if (i) expect(box.left, "ikke oppå hverandre").toBeGreaterThanOrEqual(boxes[i - 1].right);
      if (box.button) expect(Math.min(box.w, box.h)).toBeGreaterThanOrEqual(44);
    });
    const sideways = () => page.evaluate(() => document.scrollingElement!.scrollWidth);
    expect(await sideways()).toBeLessThanOrEqual(390);
    await spinWith(game, 3);
    expect(await sideways()).toBeLessThanOrEqual(390);
    await game.untilResult();
    await page.waitForTimeout(450);
    const size = await page.locator(".s-listetopp button").boundingBox();
    expect(Math.min(size!.width, size!.height)).toBeGreaterThanOrEqual(44);
    expect(await sideways()).toBeLessThanOrEqual(390);
  });
});

test("B6: vanlige navn vises i sin helhet i resultatet på mobil", async ({ page, game }) => {
  test.setTimeout(180_000); // Mange spinn. Tar lang tid på en treg maskin.
  const names = ["Kristoffer", "Alexander", "Maximilian", "Kristoffer Bakken"];
  for (const width of [360, 390, 430]) {
    for (const wheels of [1, 2, 3]) {
      await page.setViewportSize({ width, height: 844 });
      await game.open({ names, maxWheels: 3, seed: 5 });
      await spinWith(game, wheels);
      await game.untilResult();
      await page.waitForTimeout(450);
      const shown = page.getByTestId("resultat-navn");
      await expect(shown).toHaveCount(wheels);
      const cut = await shown.evaluateAll((els) =>
        els.flatMap((el) => [el, ...el.querySelectorAll("*")]).filter((el) => el.scrollWidth > el.clientWidth + 1 && el.clientWidth > 0).map((el) => el.textContent),
      );
      expect(cut, `${width} px, ${wheels} hjul`).toEqual([]);
    }
  }
});

test("B6: siste trekninger bruker hele bredden når topplisten har to kolonner", async ({ page, game }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await game.open({ names: Array.from({ length: 14 }, (_, i) => `Maria Therese ${i + 1}`), maxWheels: 1 });
  await spinWith(game, 1);
  await game.untilResult();
  await game.advance(10_000);
  await expect(page.getByTestId("toppliste")).toHaveAttribute("data-kolonner", "2");
  const name = page.getByTestId("siste-trekning").locator("> span").first();
  expect(await name.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
});

test("C9: lagnavn kuttes ikke på kampkortene, heller ikke lange klubbnavn", async ({ page, game, football }) => {
  const clubs = [
    ["Arsenal FC", "Chelsea FC"], ["Manchester City FC", "Liverpool FC"], ["Tottenham Hotspur FC", "Everton FC"],
    ["Newcastle United FC", "Aston Villa FC"], ["Manchester United FC", "Brighton & Hove Albion FC"],
  ];
  const countries = [
    ["Ghana", "Peru"], ["Elfenbenskysten", "Norge"], ["Bosnia-Hercegovina", "Japan"], ["Sør-Korea", "Iran"], ["Nederland", "De forente arabiske emirater"],
  ];
  for (const [pairs, least] of [[clubs, 3], [countries, 4]] as const) {
    football.matches = pairs.map(([home, away], i) => ({ id: i + 1, home, away, score: [1, 0], minute: 45 }));
    for (const [width, height] of [[1280, 720], [1920, 1080], [3840, 2160]]) {
      await page.setViewportSize({ width, height });
      await game.open({ names: makeNames(4), theme: "fotballvm", storage: { "shotterud-football": JSON.stringify([1, 2].map((id) => ({ id, at: START_TIME.getTime() }))) } });
      await expect(page.getByTestId("kamp").first()).toBeVisible();
      expect(await page.getByTestId("kamp").count()).toBeGreaterThanOrEqual(least);
      expect(await layoutErrors(page), `${width}x${height}`).toEqual([]);
      expect(await fontSize(page, ".s-lag .s-kutt")).toBeGreaterThanOrEqual((24 * height) / 1080 - 0.1);
    }
  }
});
