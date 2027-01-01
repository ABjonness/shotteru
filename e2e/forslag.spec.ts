import { expect, test, type BrowserContext, type Page } from "@playwright/test";
import { closeNetwork, expectMobileFriendly, MOBILE } from "./mobilhjelp";

test.use({ viewport: MOBILE });

const ISSUES = "https://github.com/ABjonness/shotteru/issues/new";
const message = (page: Page) => page.getByTestId("forslag-melding");
const field = (page: Page) => page.getByLabel("Forslag", { exact: true });
const sendButton = (page: Page) => page.getByRole("button", { name: "Send på GitHub" });
const shareButton = (page: Page) => page.getByRole("button", { name: "Del teksten" });

let log: Awaited<ReturnType<typeof closeNetwork>>;
test.beforeEach(async ({ context }) => {
  log = await closeNetwork(context);
  // GitHub nås aldri. Testen svarer selv, så vi kan lese adressen.
  await context.route("https://github.com/**", (route) => route.fulfill({ contentType: "text/html", body: "<p>Testside</p>" }));
});
test.afterEach(() => {
  expect(log.errors).toEqual([]);
  expect(log.requests).toEqual([]);
});

async function open(page: Page, text?: string) {
  await page.goto("/forslag?tema=sommer");
  if (text !== undefined) await field(page).fill(text);
}

const clipboard = async (context: BrowserContext, page: Page) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.bringToFront();
  return page.evaluate(() => navigator.clipboard.readText());
};

async function popupFrom(page: Page) {
  const [popup] = await Promise.all([page.waitForEvent("popup"), sendButton(page).click()]);
  await popup.waitForLoadState();
  return { popup, url: new URL(popup.url()) };
}

test("sender til GitHub med tekst og opplysninger utfylt", async ({ page }) => {
  await open(page);
  await expectMobileFriendly(page);
  await page.getByText("Feil", { exact: true }).click();
  const text = "Æøå & # + %\n\n**fet** <b>x</b>\nsiste";
  await field(page).fill(text);
  await page.getByLabel("Navn (valgfritt)").fill("Kari");
  const { popup, url } = await popupFrom(page);

  expect(url.origin + url.pathname).toBe(ISSUES);
  expect(url.searchParams.get("template")).toBe("forslag.md");
  expect(url.searchParams.has("labels")).toBe(false);
  expect(url.searchParams.get("title")).toBe("Feil: Æøå & # + %");
  const body = url.searchParams.get("body")!;
  expect(body).toContain("- Navn: `Kari`");
  expect(body).toMatch(/- Versjon: \d+\.\d+\.\d+\n- Tema: .+\n- Skjerm: 390 × 844/);
  expect(body.endsWith("> Æøå & # + %\n>\n> **fet** <b>x</b>\n> siste")).toBe(true);
  expect(await popup.evaluate(() => window.opener)).toBeNull();

  await expect(message(page)).toContainText("Fullfør på GitHub");
  await expect(page.getByText(/sendt/i)).toHaveCount(0);
});

test("viser hva som blir med, og at forslag er offentlige", async ({ page }) => {
  await open(page);
  await expect(page.getByText(/Dette blir med: versjon .+, tema .+, skjerm 390 × 844/)).toBeVisible();
  await expect(page.getByText(/Forslag på GitHub er offentlige\. Du trenger en GitHub-konto/)).toBeVisible();
});

test("krever 5 til 1000 tegn", async ({ page, context }) => {
  await open(page, "abc");
  await sendButton(page).click();
  await expect(page.getByRole("alert")).toHaveText("Skriv minst 5 tegn.");
  await expect(field(page)).toBeFocused();
  await field(page).fill("a".repeat(1001));
  await expect(page.getByRole("alert")).toHaveText(/for lang/);
  await shareButton(page).click();
  await sendButton(page).click();
  await expect(message(page)).toBeEmpty();
  expect(context.pages()).toHaveLength(1);
});

test("1000 tegn med vanlig norsk tekst får plass i lenken", async ({ page }) => {
  const text = `${"Jeg ønsker meg større skrift på tavlen når vi står langt unna. ".repeat(20).slice(0, 999)}å`;
  await open(page, text);
  await expect(page.getByText("1000 av 1000 tegn")).toBeVisible();
  const { url } = await popupFrom(page);
  expect(url.searchParams.get("body")).toContain(`> ${text}`);
});

test("for lang lenke: teksten kopieres og en issue uten teksten åpnes", async ({ page, context }) => {
  const text = "å".repeat(1000);
  await open(page, text);
  const { url } = await popupFrom(page);
  expect([...url.searchParams.keys()]).toEqual(["template", "title"]);
  await expect(message(page)).toContainText("Lim den inn på GitHub");
  expect(await clipboard(context, page)).toContain(`> ${text}`);
  await expectMobileFriendly(page);
});

test("for lang lenke og ingen utklippstavle: teksten vises", async ({ page, context }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", { value: undefined });
    document.execCommand = () => false;
  });
  await open(page, "å".repeat(1000));
  await sendButton(page).click();
  await expect(page.getByLabel("Teksten som skal kopieres")).toHaveValue(/å{1000}/);
  await expect(page.getByRole("link", { name: "Åpne GitHub" })).toHaveAttribute("href", /issues\/new\?template=/);
  expect(context.pages()).toHaveLength(1);
});

test("blokkert ny fane gir en lenke å trykke på", async ({ page }) => {
  await page.addInitScript(() => void (window.open = () => null));
  await open(page, "Mer konfetti");
  await sendButton(page).click();
  const link = page.getByRole("link", { name: "Åpne GitHub" });
  await expect(link).toHaveAttribute("rel", /noopener/);
  await expectMobileFriendly(page);
  const [popup] = await Promise.all([page.context().waitForEvent("page"), link.click()]);
  await popup.waitForLoadState();
  expect(new URL(popup.url()).searchParams.get("title")).toBe("Ønske: Mer konfetti");
});

test.describe("Del teksten", () => {
  test("bruker delingsmenyen, og tåler at den avbrytes", async ({ page }) => {
    await page.addInitScript(() => {
      const w = window as unknown as { delt: ShareData[]; avbryt: boolean };
      w.delt = [];
      navigator.share = async (data) => {
        if (w.avbryt) throw new DOMException("avbrutt", "AbortError");
        w.delt.push(data!);
      };
    });
    await open(page, "Mer konfetti");
    await page.evaluate(() => void ((window as unknown as { avbryt: boolean }).avbryt = true));
    await shareButton(page).click();
    await page.waitForTimeout(200);
    await expect(message(page)).toBeEmpty();
    await expect(field(page)).toHaveValue("Mer konfetti");

    await page.evaluate(() => void ((window as unknown as { avbryt: boolean }).avbryt = false));
    await shareButton(page).click();
    await expect(message(page)).toContainText("Fullfør i appen du valgte");
    const shared = await page.evaluate(() => (window as unknown as { delt: ShareData[] }).delt);
    expect(shared).toHaveLength(1);
    expect(shared[0].text).toContain("Mer konfetti");
    expect(shared[0].text).toContain("skjerm 390 × 844");
  });

  for (const withClipboard of [true, false]) {
    test(`kopierer uten delingsmeny, ${withClipboard ? "med" : "uten"} navigator.clipboard`, async ({ page, context }) => {
      await page.addInitScript((keep) => {
        Object.defineProperty(navigator, "share", { value: undefined });
        if (!keep) {
          const real = navigator.clipboard;
          Object.defineProperty(navigator, "clipboard", { value: undefined, configurable: true });
          (window as unknown as { ekte: Clipboard }).ekte = real;
        }
      }, withClipboard);
      await open(page, "Mer konfetti, takk");
      await shareButton(page).click();
      await expect(message(page)).toContainText("Teksten er kopiert");
      await context.grantPermissions(["clipboard-read"]);
      const copied = await page.evaluate(() => ((window as unknown as { ekte?: Clipboard }).ekte ?? navigator.clipboard).readText());
      expect(copied).toContain("Mer konfetti, takk");
    });
  }

  test("viser teksten når den ikke kan kopieres", async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "share", { value: undefined });
      Object.defineProperty(navigator, "clipboard", { value: undefined });
      document.execCommand = () => false;
    });
    await open(page, "Mer konfetti");
    await shareButton(page).click();
    await expect(page.getByLabel("Teksten som skal kopieres")).toHaveValue(/Mer konfetti/);
  });
});

test("utkastet overlever en oppdatering og kan tømmes", async ({ page }) => {
  await open(page, "Halvferdig forslag");
  await page.getByText("Annet", { exact: true }).click();
  await page.reload();
  await expect(field(page)).toHaveValue("Halvferdig forslag");
  await expect(page.getByLabel("Annet")).toBeChecked();
  await popupFrom(page);
  await expect(field(page)).toHaveValue("Halvferdig forslag");
  await page.getByRole("button", { name: "Tøm skjemaet" }).click();
  await expect(field(page)).toHaveValue("");
  await page.reload();
  await expect(field(page)).toHaveValue("");
});

test("kan brukes med tastaturet", async ({ page }) => {
  await open(page);
  await page.getByLabel("Ønske").focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByLabel("Annet")).toBeChecked();
  await page.keyboard.press("Tab");
  await expect(field(page)).toBeFocused();
  expect(await field(page).evaluate((el) => getComputedStyle(el).outlineStyle)).not.toBe("none");
});
