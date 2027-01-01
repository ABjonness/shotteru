// Innstillingene og oppsummeringen (A8, B5, C2, C4, C5, C6, C8, C9, E2, E3).
import type { Page } from "@playwright/test";
import { expect, expectNoErrors, makeNames, START_TIME, test } from "./hjelp";

const panel = (page: Page) => page.getByRole("dialog", { name: "Innstillinger" });
const summaryDialog = (page: Page) => page.getByTestId("oppsummering");
const storedNames = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem("shotterud-names") ?? "[]") as string[]);

/** Lagret kveld med én shot hver til dem i hits, ett minutt mellom hver. */
const evening = (names: string[], hits: string[]) => ({
  "shotterud-names": JSON.stringify(names),
  "shotterud-players": JSON.stringify(names.map((name, i) => ({ id: `p${i}`, name, paused: false }))),
  "shotterud-history": JSON.stringify({
    startedAt: START_TIME.getTime() - 95 * 60_000,
    spins: hits.length,
    roster: {},
    entries: hits.map((name, i) => {
      const id = `p${names.indexOf(name)}`;
      return { id: `e${i}`, roundId: `r${i}`, at: START_TIME.getTime() - (i + 1) * 60_000, playerId: id, name, outcome: "shot", drinkers: [id] };
    }),
  }),
});

test("dialogen holder på fokus, og Esc gir det tilbake til knappen", async ({ game, page, log }) => {
  await game.open({ names: makeNames(3) });
  // Med mus slipper knappen fokus med vilje, se testen for B7. Her åpnes dialogen med tastaturet.
  await page.getByRole("button", { name: "Innstillinger", exact: true }).focus();
  await page.keyboard.press("Enter");
  await expect(panel(page)).toHaveAttribute("aria-labelledby", /.+/);
  for (const key of ["Tab", "Shift+Tab", "Shift+Tab", "Shift+Tab"]) {
    await page.keyboard.press(key);
    expect(await panel(page).evaluate((el) => el.contains(document.activeElement))).toBe(true);
  }
  await game.closeSettings();
  await expect(page.getByRole("button", { name: "Innstillinger", exact: true })).toBeFocused();
  expectNoErrors(log);
});

test("innlimt liste, duplikat, navnebytte, sletting og angre", async ({ game, page, context, log }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await game.open({ names: ["Ada"] });
  await game.openSettings();
  await page.evaluate(() => navigator.clipboard.writeText("Birk\nCeline, Didrik\nADA"));
  await page.getByLabel("Legg til navn").click();
  await page.keyboard.press("ControlOrMeta+v");
  await page.keyboard.press("Enter");
  await expect(page.getByText("La til 3 deltakere. Allerede med: ADA.")).toBeVisible();
  expect(await storedNames(page)).toEqual(["Ada", "Birk", "Celine", "Didrik"]);

  await page.getByRole("button", { name: "Rediger Birk" }).click();
  await page.keyboard.type("Øyvind");
  await page.keyboard.press("Escape");
  await expect(panel(page)).toBeVisible();
  await page.getByRole("button", { name: "Rediger Birk" }).click();
  await page.keyboard.type("Øyvind");
  await page.keyboard.press("Enter");
  expect(await storedNames(page)).toEqual(["Ada", "Øyvind", "Celine", "Didrik"]);

  await game.removePerson("Celine");
  await expect(page.getByText("Celine er slettet", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Angre" }).click();
  expect(await storedNames(page)).toEqual(["Ada", "Øyvind", "Celine", "Didrik"]);
  await game.removePerson("Ada");
  await game.advance(9000);
  await expect(page.getByRole("button", { name: "Angre" })).toHaveCount(0);
  expectNoErrors(log);
});

test("hurtigtaster er av når man skriver", async ({ game, page }) => {
  await game.open({ names: makeNames(3) });
  await game.openSettings();
  await page.getByLabel("Legg til navn").click();
  await page.keyboard.type("Sissi mf");
  await expect(page.getByLabel("Legg til navn")).toHaveValue("Sissi mf");
  await expect(page.getByTestId("spill")).toHaveAttribute("data-fase", "stoppet");
  await expect(page.getByTestId("spill")).toHaveAttribute("data-running", "false");
  await expect(panel(page)).toBeVisible();
});

test("innstillingene overlever at siden oppdateres", async ({ game, page }) => {
  await game.open({ names: makeNames(3) });
  await game.openSettings();
  await page.getByRole("switch", { name: "Pause Ada" }).click();
  await game.setMaxWheels(2);
  await page.getByRole("switch", { name: "Varsel før spinn" }).click();
  await page.getByRole("switch", { name: "Drikk vann" }).click();
  await page.getByRole("slider", { name: "Vekt for «Drikk vann»" }).fill("3");
  await expect(page.getByText("3, ca. 75 %")).toBeVisible();
  await page.getByRole("switch", { name: "Ta en shot" }).click();
  await expect(page.getByRole("switch", { name: "Drikk vann" })).toHaveAttribute("aria-disabled", "true");
  await page.getByRole("switch", { name: "Maks shots per person" }).click();
  await page.getByRole("radio", { name: "Pride" }).click();
  await game.reload();
  await game.openSettings();
  await expect(page.getByRole("switch", { name: "Pause Ada" })).toBeChecked();
  await expect(page.getByRole("radio", { name: "2", exact: true })).toBeChecked();
  await expect(page.getByRole("switch", { name: "Varsel før spinn" })).not.toBeChecked();
  await expect(page.getByRole("switch", { name: "Ta en shot" })).not.toBeChecked();
  await expect(page.getByRole("slider", { name: "Antall shots" })).toHaveValue("5");
  await expect(page.getByRole("radio", { name: "Pride" })).toBeChecked();
});

test("fotballkamper kan velges bort og huskes", async ({ game, page, football }) => {
  football.matches = [
    { id: 1, home: "Norge", away: "Brasil", score: [1, 0] },
    { id: 2, home: "Spania", away: "Japan", score: null, status: "TIMED" },
  ];
  await game.open({ names: makeNames(3), theme: "fotballvm" });
  await game.openSettings();
  const first = page.getByRole("checkbox", { name: /Norge mot Brasil/ });
  await expect(first).toBeChecked();
  await first.click();
  await game.reload();
  await game.openSettings();
  await expect(first).not.toBeChecked();
  await expect(page.getByRole("checkbox", { name: /Spania mot Japan/ })).toBeChecked();
  await page.getByRole("button", { name: "Velg alle" }).click();
  await expect(first).toBeChecked();
});

test("mobil: store nok trykkflater og ingen sidelengs rulling", async ({ game, page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await game.open({ names: ["Wilhelmina Marie Storhaugsmoen", "W".repeat(30), "Ada"], theme: "fotballvm" });
  await game.openSettings();
  for (const name of ["Drikk vann", "Maks shots per person", "Minste tid mellom treff"]) {
    await page.getByRole("switch", { name }).click();
  }
  const problems = await panel(page).evaluate((dialog) => {
    const found: string[] = [];
    for (const el of [dialog, ...dialog.querySelectorAll<HTMLElement>("*")]) {
      if (el.scrollWidth > el.clientWidth + 1 && /auto|scroll/.test(getComputedStyle(el).overflowX)) found.push(`ruller: ${el.className}`);
      if (!el.matches("button, input, textarea")) continue;
      const { width, height, left, right } = el.getBoundingClientRect();
      const name = el.getAttribute("aria-label") ?? el.textContent ?? "";
      if (width < 44 || height < 44) found.push(`for liten: ${name} ${width}x${height}`);
      if (left < 0 || right > innerWidth) found.push(`utenfor: ${name}`);
    }
    if (document.documentElement.scrollWidth > innerWidth) found.push("siden ruller sidelengs");
    return found;
  });
  expect(problems).toEqual([]);
});

test.describe("oppsummeringen", () => {
  const names = makeNames(20);
  const long = ["Wilhelmina Marie Storhaugsmoen", "Kristoffer Oliver Alexandersen", "Øystein Ærlig Åsmundsen Østby", ...names];

  for (const [width, height] of [[1280, 720], [1920, 1080], [3840, 2160]]) {
    test(`${width}x${height}: får plass og er lesbar`, async ({ game, page }) => {
      await page.setViewportSize({ width, height });
      await game.open({ storage: evening(long, [...long.slice(0, 3), ...long.slice(0, 3)]) });
      await game.openSettings();
      await game.press(page.getByRole("button", { name: "Avslutt kvelden" }));
      const dialog = summaryDialog(page);
      await expect(dialog).toContainText("Kristoffer Oliver Alexandersen, Wilhelmina Marie Storhaugsmoen og Øystein Ærlig Åsmundsen Østby");
      await expect(dialog).toContainText("Ada, Ada 2, Birk og 17 til");
      await expect(dialog).toContainText("1 t 35 min");
      const { overflow, smallest } = await dialog.evaluate((el) => ({
        overflow: Math.max(el.scrollHeight - el.clientHeight, el.scrollWidth - el.clientWidth),
        smallest: Math.min(...[...el.querySelectorAll("dt, dd, button, h2")].map((e) => parseFloat(getComputedStyle(e).fontSize))),
      }));
      expect(overflow, "rulling i px").toBeLessThanOrEqual(0);
      expect(smallest, "minste tekst").toBeGreaterThanOrEqual((28 * height) / 1080);
    });
  }

  test("ny kveld krever bekreftelse og beholder deltakerne", async ({ game, page, log }) => {
    await game.open({ storage: evening(names, ["Ada", "Birk", "Ada"]) });
    await game.openSettings();
    await game.press(page.getByRole("button", { name: "Avslutt kvelden" }));
    await expect(panel(page)).toHaveCount(0);
    const dialog = summaryDialog(page);
    await expect(dialog).toContainText("2 shots");
    await dialog.getByRole("button", { name: "Ny kveld" }).click();
    await page.getByRole("alertdialog").getByRole("button", { name: "Avbryt" }).click();
    expect(await game.totalShots()).toBe(3);
    await dialog.getByRole("button", { name: "Ny kveld" }).click();
    await page.getByRole("alertdialog").getByRole("button", { name: "Start ny kveld" }).click();
    await expect(dialog).toHaveCount(0);
    expect(await game.totalShots()).toBe(0);
    expect(await storedNames(page)).toEqual(names);
    expectNoErrors(log);
  });

  test("tom kveld", async ({ game, page }) => {
    await game.open();
    await game.openSettings();
      await game.press(page.getByRole("button", { name: "Avslutt kvelden" }));
    await expect(summaryDialog(page)).toContainText("Ingen spinn ennå");
    await page.keyboard.press("Escape");
    await expect(summaryDialog(page)).toHaveCount(0);
  });
});

test("B7: «Tøm historikk» skjules ikke mens den har tastaturfokus", async ({ game, page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await game.open({ names: makeNames(4), minTime: 600, maxTime: 600, storage: evening(makeNames(4), [makeNames(4)[0]]) });
  await game.start();
  const button = page.getByRole("button", { name: "Tøm historikk" });
  await page.keyboard.press("Tab");
  await button.focus();
  await game.advance(6000);
  await expect(button).toBeVisible();
  await expect(button).toBeFocused();
  await button.blur();
  await game.advance(9000);
  await expect(page.getByTestId("spill")).toHaveAttribute("data-rolig", "true");
});

test("B7: etter at innstillingene er lukket, skjules knappene igjen og mellomrom stopper spillet", async ({ game, page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  for (const open of ["hurtigtast", "mus"]) {
    await game.open({ names: makeNames(4), minTime: 600, maxTime: 600 });
    await game.start();
    if (open === "mus") await game.press(page.getByRole("button", { name: "Innstillinger" }));
    else await page.keyboard.press("i");
    await expect(panel(page)).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(panel(page)).toHaveCount(0);
    await game.advance(6000);
    await expect(page.getByTestId("spill")).toHaveAttribute("data-rolig", "true");
    await page.keyboard.press(" ");
    await expect(page.getByTestId("spill")).toHaveAttribute("data-running", "false");
    await expect(panel(page)).toHaveCount(0);
  }
});
