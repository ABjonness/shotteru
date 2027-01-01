import { expect, test, type BrowserContext, type Page } from "@playwright/test";
import { guestTopic, remoteTopic } from "../src/lib/realtime/codes";
import { closeWithEsc } from "./hjelp";
import { closeNetwork, expectMobileFriendly, FakeRealtime, FakeTv, MOBILE, ROOM, useLocalTransport } from "./mobilhjelp";

test.use({ viewport: MOBILE });

const link = (page: Page) => page.getByTestId("forbindelse");
const connected = (page: Page, timeout = 10_000) =>
  expect(link(page)).toHaveAttribute("data-status", "tilkoblet", { timeout });
const joinButton = (page: Page) => page.getByRole("button", { name: "Bli med", exact: true });
const offline = (page: Page, off: boolean) =>
  page.evaluate((type) => void window.dispatchEvent(new Event(type)), off ? "offline" : "online");

async function openGuest(context: BrowserContext, code = ROOM.code) {
  const page = await context.newPage();
  await page.goto(`/bli-med/${code}`);
  return page;
}

async function openRemote(context: BrowserContext, key = ROOM.key) {
  const page = await context.newPage();
  await page.goto(`/fjernkontroll#${key}`);
  return page;
}

async function join(page: Page, name: string) {
  await connected(page);
  await page.getByLabel("Navnet ditt").fill(name);
  await joinButton(page).click();
}

let log: Awaited<ReturnType<typeof closeNetwork>>;
test.beforeEach(async ({ context }) => {
  log = await closeNetwork(context);
});
test.afterEach(() => {
  expect(log.errors).toEqual([]);
});

test.describe("mobilsidene", () => {
  let tv: FakeTv;
  test.beforeEach(async ({ context }) => {
    await useLocalTransport(context);
    tv = new FakeTv();
    await tv.openLocal(context);
  });
  test.afterEach(() => {
    expect(log.requests).toEqual([]);
  });

  test("gjesten blir med, og navnet huskes", async ({ context }) => {
    const page = await openGuest(context);
    await expectMobileFriendly(page);
    await join(page, "  Åse   Marie ");
    await expect(page.getByRole("heading", { name: "Du er med" })).toBeVisible();
    await expect(page.getByText("Åse Marie", { exact: true })).toBeVisible();
    expect(tv.names()).toEqual(["Åse Marie"]);
    await expectMobileFriendly(page);

    await page.reload();
    await expect(page.getByRole("heading", { name: "Du er med" })).toBeVisible();
    await page.getByRole("button", { name: "Legg til en til" }).click();
    await join(page, "Birk");
    await expect(page.getByText("Birk", { exact: true })).toBeVisible();
    expect(tv.names()).toEqual(["Åse Marie", "Birk"]);
  });

  test("gjesten får vite hvorfor det ikke gikk", async ({ context }) => {
    tv.setNames(["Kari"]);
    const page = await openGuest(context);
    await connected(page);
    const alert = page.getByRole("alert");
    await joinButton(page).click();
    await expect(alert).toHaveText("Skriv navnet ditt");
    await join(page, "KARI");
    await expect(alert).toHaveText("Navnet er tatt");
    await join(page, "a".repeat(31));
    await expect(alert).toHaveText("Navnet er for langt");
    await expectMobileFriendly(page);
    tv.setNames(Array.from({ length: 60 }, (_, i) => `Person ${i}`));
    await join(page, "Ola");
    await expect(alert).toHaveText("For mange deltakere");
  });

  test("skript i navnefeltet blir vanlig tekst", async ({ context }) => {
    const page = await openGuest(context);
    const remote = await openRemote(context);
    const name = "<img src=x onerror=alert(1)>";
    await join(page, name);
    await expect(page.getByText(name)).toBeVisible();
    await expect(remote.getByText(name)).toBeVisible();
    for (const p of [page, remote]) expect(await p.locator("main img").count()).toBe(0);
  });

  test("feil romkode", async ({ context }) => {
    const page = await openGuest(context, "ZZZZZZ");
    await expect(link(page)).toHaveText("Kobler til");
    await expect(link(page)).toHaveText("Fant ikke rommet");
    await expectMobileFriendly(page);
    await page.getByLabel("Romkode").fill("abc");
    await page.getByRole("button", { name: "Finn rommet" }).click();
    await expect(page.getByRole("alert").filter({ hasText: "seks tegn" })).toBeVisible();
    await page.getByLabel("Romkode").fill("test-23");
    await page.getByRole("button", { name: "Finn rommet" }).click();
    await expect(page).toHaveURL(/\/bli-med\/TEST23$/);
    await connected(page);
  });

  test("ugyldig lenke gir et felt for romkoden", async ({ context }) => {
    const page = await openGuest(context, "%3Cscript%3E");
    await expect(page.getByText("Romkoden er ikke gyldig")).toBeVisible();
    await expect(page.getByLabel("Romkode")).toBeVisible();
    await expectMobileFriendly(page);
  });

  test("nettbrudd hos gjesten", async ({ context }) => {
    const page = await openGuest(context);
    await connected(page);
    await offline(page, true);
    await expect(link(page)).toHaveText(/Mistet kontakten med TV-en/);
    await expect(joinButton(page)).toBeDisabled();
    await offline(page, false);
    await join(page, "Kari");
    await expect(page.getByRole("heading", { name: "Du er med" })).toBeVisible();
  });

  test("et nytt forsøk etter manglende svar gir én person", async ({ context }) => {
    const page = await openGuest(context);
    await connected(page);
    tv.silent = true;
    await page.getByLabel("Navnet ditt").fill("Kari");
    await joinButton(page).click();
    await expect(page.getByRole("alert")).toHaveText(/Fikk ikke svar fra TV-en/, { timeout: 15_000 });
    tv.silent = false;
    await joinButton(page).click();
    await expect(page.getByRole("heading", { name: "Du er med" })).toBeVisible();
    expect(tv.names()).toEqual(["Kari"]);
  });

  test("fjernkontrollen styrer spillet", async ({ context }) => {
    tv.setNames(["Ada", "Birk med et ganske langt navn her", "Celine"]);
    const page = await openRemote(context);
    await connected(page);
    await expect(page.getByTestId("fase")).toHaveText("Stoppet");
    await expectMobileFriendly(page);

    await page.getByRole("button", { name: "Start" }).click();
    await expect(page.getByTestId("fase")).toHaveText("Venter på neste spinn");
    await expect(page.getByRole("button", { name: "Stopp" })).toBeVisible();

    await page.getByRole("button", { name: "Sett Ada på pause" }).click();
    await expect(page.getByRole("button", { name: "La Ada være med igjen" })).toBeVisible();
    await expect(page.getByText("2 av 3 er med")).toBeVisible();

    await page.getByRole("button", { name: "Slå av lyden" }).click();
    await expect(page.getByRole("button", { name: "Slå på lyden" })).toBeVisible();

    await page.getByRole("button", { name: "Spinn nå" }).click();
    await expect(page.getByTestId("fase")).toHaveText("Spinner");
    await expect(page.getByRole("button", { name: "Spinn nå" })).toBeDisabled();
    await page.getByRole("button", { name: "Stopp" }).click();
    await expect(page.getByTestId("fase")).toHaveText("Stoppet");
  });

  test("dobbelttrykk på Start stopper ikke spillet igjen", async ({ context }) => {
    tv.setNames(["Ada"]);
    const page = await openRemote(context);
    await connected(page);
    const box = (await page.getByRole("button", { name: "Start" }).boundingBox())!;
    for (let i = 0; i < 4; i++) await page.mouse.click(box.x + 20, box.y + 20, { delay: 20 });
    await page.waitForTimeout(500);
    expect(tv.state.running).toBe(true);
  });

  test("et trykk uten svar kjøres ikke når TV-en er tilbake", async ({ context }) => {
    tv.setNames(["Ada"]);
    const page = await openRemote(context);
    await connected(page);
    tv.silent = true;
    await page.getByRole("button", { name: "Start" }).click();
    await offline(page, true);
    await expect(link(page)).toHaveText(/Mistet kontakten/);
    await expect(page.getByRole("button", { name: "Start" })).toBeDisabled();
    tv.silent = false;
    await offline(page, false);
    await connected(page);
    await page.waitForTimeout(2_500);
    expect(tv.state.running).toBe(false);
  });

  test("fjernkontroll uten gyldig nøkkel", async ({ context }) => {
    for (const key of ["", ROOM.code, "abcdefghijklmnopqrstuvw!"]) {
      const page = await openRemote(context, key);
      await expect(page.getByText("Lenken er ikke gyldig")).toBeVisible();
      await expect(page.getByRole("button")).toHaveCount(0);
      await page.close();
    }
    const old = await openRemote(context, "xxxxxxxxxxxxxxxxxxxxxxxx");
    await expect(link(old)).toHaveText("Fant ikke TV-en");
    await expect(old.getByRole("button", { name: "Start" })).toHaveCount(0);
  });

  test("gjesten finner forslagssiden og veien tilbake", async ({ context }) => {
    const page = await openGuest(context);
    await connected(page);
    await page.getByRole("link", { name: "Foreslå forbedring" }).click();
    await expect(page).toHaveURL(/\/forslag\?tema=sommer$/);
    await page.getByRole("link", { name: "Tilbake til «Bli med»" }).click();
    await connected(page);
  });

  test("ukjent adresse har norsk side", async ({ page }) => {
    await page.goto("/finnes-ikke");
    await expect(page.getByRole("heading", { name: "Fant ikke siden" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Til Shotteru" })).toHaveAttribute("href", "/");
  });
});

test.describe("Supabase-transporten mot en falsk server", () => {
  let server: FakeRealtime;
  let tv: FakeTv;
  test.beforeEach(async ({ context }) => {
    server = new FakeRealtime();
    await server.install(context);
    tv = new FakeTv();
    server.attach(tv);
  });
  test.afterEach(() => {
    // Ingenting faller tilbake til HTTP, som kunne kommet fram for sent.
    expect(log.requests).toEqual([]);
  });

  test("gjest og fjernkontroll på hver sin kanal", async ({ context }) => {
    const guest = await openGuest(context);
    const remote = await openRemote(context);
    await join(guest, "Åse 🎉");
    await expect(guest.getByRole("heading", { name: "Du er med" })).toBeVisible();
    await expect(remote.getByText("Åse 🎉")).toBeVisible();
    await remote.getByRole("button", { name: "Start" }).click();
    await expect(remote.getByRole("button", { name: "Stopp" })).toBeVisible();
    expect(tv.state.running).toBe(true);
    expect(new Set(server.joins)).toEqual(new Set([`realtime:${guestTopic(ROOM.code)}`, `realtime:${remoteTopic(ROOM.key)}`]));
  });

  test("brudd og ny tilkobling", async ({ context }) => {
    const page = await openGuest(context);
    await connected(page);
    server.mode = "nede";
    await server.drop();
    await expect(link(page)).toHaveText(/Mistet kontakten/);
    await page.waitForTimeout(3_000);
    server.mode = "oppe";
    await connected(page, 15_000);
    await join(page, "Kari");
    await expect(page.getByRole("heading", { name: "Du er med" })).toBeVisible();
    await server.drop();
    await expect(link(page)).toHaveText(/Mistet kontakten/);
    await connected(page, 20_000);
  });

  test("øker pausen når serveren avviser eller er nede", async ({ context }) => {
    server.mode = "avviser";
    const page = await openGuest(context);
    await expect(link(page)).toHaveText(/Får ikke koblet til/, { timeout: 15_000 });
    await page.waitForTimeout(3_000);
    expect(server.joins.length).toBeGreaterThanOrEqual(2);
    expect(server.joins.length).toBeLessThanOrEqual(5);
    server.mode = "nede";
    await server.drop();
    const before = server.connections;
    await page.waitForTimeout(8_000);
    expect(server.connections - before).toBeLessThanOrEqual(3);
    server.mode = "oppe";
    await page.evaluate(() => void window.dispatchEvent(new Event("online")));
    await connected(page);
  });
});

// Disse krever at spillsiden bruker useRoom og viser QR-kodene.
test.describe("mot spillsiden", () => {
  const TV = { width: 1920, height: 1080 };

  async function openTv(context: BrowserContext, names: string[] = []) {
    const page = await context.newPage();
    await page.setViewportSize(TV);
    await page.goto("/robots.txt");
    await page.evaluate((names) => localStorage.setItem("shotterud-names", JSON.stringify(names)), names);
    await page.goto("/");
    const joinUrl = (await page.getByTestId("qr-bli-med").first().getAttribute("data-url"))!;
    await openSettings(page);
    const remoteUrl = (await page.getByTestId("qr-fjern").getAttribute("data-url"))!;
    await closeWithEsc(page);
    return { page, joinUrl, remoteUrl };
  }

  async function openSettings(page: Page) {
    await page.mouse.move(400, 400);
    await page.getByRole("button", { name: "Innstillinger", exact: true }).click();
  }

  const open = async (context: BrowserContext, url: string) => {
    const page = await context.newPage();
    await page.goto(url);
    return page;
  };
  const savedNames = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem("shotterud-names") ?? "[]") as string[]);
  const running = (page: Page) => page.getByTestId("spill").getAttribute("data-running");

  test("to gjester og én fjernkontroll", async ({ context }) => {
    await useLocalTransport(context);
    const tv = await openTv(context);
    const remoteKey = new URL(tv.remoteUrl).hash.slice(1);
    expect(tv.joinUrl).not.toContain(remoteKey);
    await expect(tv.page.getByTestId("romkode").first()).toHaveText(new URL(tv.joinUrl).pathname.split("/").at(-1)!);

    const [ada, birk, remote] = [await open(context, tv.joinUrl), await open(context, tv.joinUrl), await open(context, tv.remoteUrl)];
    await join(ada, "Ada");
    await join(birk, "Birk");
    for (const p of [ada, birk]) await expect(p.getByRole("heading", { name: "Du er med" })).toBeVisible();
    await expect.poll(() => savedNames(tv.page)).toEqual(["Ada", "Birk"]);
    await expect(remote.getByTestId("deltaker")).toHaveCount(2);

    await remote.getByRole("button", { name: "Start" }).click();
    await expect.poll(() => running(tv.page)).toBe("true");
    await remote.getByRole("button", { name: "Sett Birk på pause" }).click();
    await expect(remote.getByRole("button", { name: "La Birk være med igjen" })).toBeVisible();
    await remote.getByRole("button", { name: "Slå av lyden" }).click();
    await expect(remote.getByRole("button", { name: "Slå på lyden" })).toBeVisible();
    await remote.getByRole("button", { name: "Spinn nå" }).click();
    await expect(tv.page.getByTestId("spill")).toHaveAttribute("data-fase", "spinner");
    await expect(remote.getByTestId("fase")).toHaveAttribute("data-fase", "spinner");
    await remote.getByRole("button", { name: "Stopp" }).click();
    await expect.poll(() => running(tv.page)).toBe("false");
  });

  test("TV-en mister nettet, spiller videre og kommer tilbake", async ({ context }) => {
    await useLocalTransport(context);
    const tv = await openTv(context, ["Ada", "Birk"]);
    const remote = await open(context, tv.remoteUrl);
    await connected(remote);
    await offline(tv.page, true);
    await tv.page.mouse.move(500, 500);
    await tv.page.getByRole("button", { name: "Spinn nå" }).click();
    await expect(tv.page.getByTestId("spill")).toHaveAttribute("data-fase", "spinner");
    await offline(tv.page, false);
    await expect(remote.getByTestId("fase")).toHaveAttribute("data-fase", /spinner|viser/);
  });

  test("feil romkode mot en ekte TV", async ({ context }) => {
    await useLocalTransport(context);
    await openTv(context);
    const page = await openGuest(context, "ZZZZZZ");
    await expect(link(page)).toHaveText("Fant ikke rommet");
  });

  test("skript i navnefeltet kjøres ikke på TV-en", async ({ context }) => {
    await useLocalTransport(context);
    const tv = await openTv(context);
    await tv.page.evaluate(() => void (window.alert = () => void ((window as unknown as { hacket: boolean }).hacket = true)));
    const page = await open(context, tv.joinUrl);
    const name = "<img src=x onerror=alert(1)>";
    await join(page, name);
    await expect.poll(() => savedNames(tv.page)).toEqual([name]);
    await tv.page.waitForTimeout(300);
    expect(await tv.page.locator('img[src="x"]').count()).toBe(0);
    expect(await tv.page.evaluate(() => "hacket" in window)).toBe(false);
  });

  test("gjest som prøver å styre via gjestekanalen", async ({ context }) => {
    await useLocalTransport(context);
    const tv = await openTv(context, ["Ada", "Birk"]);
    const page = await open(context, tv.joinUrl);
    await connected(page);
    const heard = await page.evaluate(async (topic) => {
      const channel = new BroadcastChannel(`shotteru:${topic}`);
      const heard: string[] = [];
      channel.onmessage = (e) => heard.push(JSON.stringify(e.data));
      const ids = { from: "angriper1", at: Date.now() };
      ["start", "spinn", "stopp"].forEach((name, i) =>
        channel.postMessage({ type: "kommando", ...ids, reqId: `angrep-nr-${i}`, command: { name } }),
      );
      channel.postMessage({ type: "kommando", ...ids, reqId: "angrep-nr-8", command: { name: "lyd", muted: true } });
      channel.postMessage({ type: "bli-med", from: "angriper1", reqId: "angrep-nr-9", name: "Per", command: { name: "start" } });
      for (const junk of [null, 7, "start", [], { type: "hei" }]) channel.postMessage(junk);
      channel.postMessage({ type: "hei", from: "angriper1" });
      await new Promise((done) => setTimeout(done, 1_500));
      channel.close();
      return heard;
    }, guestTopic(new URL(tv.joinUrl).pathname.split("/").at(-1)!));
    expect(await running(tv.page)).toBe("false");
    await expect(tv.page.getByTestId("spill")).toHaveAttribute("data-fase", "stoppet");
    expect(await savedNames(tv.page)).toEqual(["Ada", "Birk"]);
    // TV-en svarer på «hei», men røper verken navn eller nøkkel.
    expect(heard.length).toBeGreaterThan(0);
    expect(heard.join()).not.toMatch(/Ada|Birk/);
    expect(heard.join()).not.toContain(new URL(tv.remoteUrl).hash.slice(1));
  });

  test("ny kode gjør gamle lenker ugyldige", async ({ context }) => {
    await useLocalTransport(context);
    const tv = await openTv(context, ["Ada"]);
    const [guest, remote] = [await open(context, tv.joinUrl), await open(context, tv.remoteUrl)];
    await connected(guest);
    await connected(remote);
    await openSettings(tv.page);
    await tv.page.getByRole("button", { name: "Ny kode" }).click();
    await expect(tv.page.getByTestId("qr-fjern")).not.toHaveAttribute("data-url", tv.remoteUrl);
    await Promise.all([guest.reload(), remote.reload()]);
    await expect(link(guest)).toHaveText("Fant ikke rommet");
    await expect(link(remote)).toHaveText("Fant ikke TV-en");
  });

  test("over Supabase-transporten, også når den faller ned", async ({ context }) => {
    const server = new FakeRealtime();
    await server.install(context);
    const tv = await openTv(context, ["Ada"]);
    const guest = await open(context, tv.joinUrl);
    await join(guest, "Birk");
    await expect.poll(() => savedNames(tv.page)).toEqual(["Ada", "Birk"]);
    server.mode = "nede";
    await server.drop();
    await tv.page.mouse.move(500, 500);
    await tv.page.getByRole("button", { name: "Spinn nå" }).click();
    await expect(tv.page.getByTestId("spill")).toHaveAttribute("data-fase", "spinner");
    server.mode = "oppe";
    await expect(link(guest)).toHaveAttribute("data-status", "tilkoblet", { timeout: 30_000 });
  });
});
