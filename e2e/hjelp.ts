// Felles hjelp for Playwright-testene.
// Alt som leser eller betjener siden, ligger her. Hver lesing bruker data-testid når den finnes,
// ellers strukturen i den gamle appen. Da kan de samme testene vise feilen før og etter retting.
import { test as base, expect, type BrowserContext, type Locator, type Page } from "@playwright/test";

export { expect };

// ---------- Logg og nettverk ----------

export interface PageLog {
  consoleErrors: string[];
  pageErrors: string[];
  /** Adresser utenfor localhost som appen prøvde å nå. */
  blocked: string[];
}

const isLocal = (url: string) => {
  const { protocol, hostname } = new URL(url);
  return ["data:", "blob:", "about:"].includes(protocol) || hostname === "localhost" || hostname === "127.0.0.1";
};

// ---------- Fotball ----------

export interface MockMatch {
  id: number;
  home: string;
  away: string;
  score: [number, number] | null;
  status?: string;
  utcDate?: string;
  minute?: number | null;
  /** Målscorere fra API-et. Utelatt betyr at API-et ikke oppgir dem, slik gratisplanen gjør. */
  scorers?: { team: string; player: string; minute: number }[];
}

/** Lager svar på samme form som supabase/functions/football-live. */
export class FootballMock {
  matches: MockMatch[] = [];
  /** Settes for å svare med feil, slik funksjonen gjør når API-et ikke svarer. */
  error: string | null = null;
  calls = 0;

  body() {
    if (this.error) return { error: this.error, goals: [], matches: [] };
    const goals: { matchId: number; team: string; player: string; minute: number }[] = [];
    for (const m of this.matches) {
      if (!["IN_PLAY", "LIVE", "PAUSED"].includes(m.status ?? "IN_PLAY")) continue;
      if (m.scorers?.length) {
        goals.push(...m.scorers.map((s) => ({ matchId: m.id, ...s })));
      } else if (m.score) {
        if (m.score[0] > 0) goals.push({ matchId: m.id, team: m.home, player: "Ukjent spiller", minute: 0 });
        if (m.score[1] > 0) goals.push({ matchId: m.id, team: m.away, player: "Ukjent spiller", minute: 0 });
      }
    }
    return {
      goals,
      matches: this.matches.map((m) => ({
        id: m.id,
        homeTeam: m.home,
        awayTeam: m.away,
        homeScore: m.score?.[0] ?? null,
        awayScore: m.score?.[1] ?? null,
        status: m.status ?? "IN_PLAY",
        minute: m.minute ?? null,
        utcDate: m.utcDate ?? "2027-01-15T19:00:00Z",
      })),
      matchCount: this.matches.length,
    };
  }

  async install(context: BrowserContext) {
    await context.route("**/functions/v1/football-live", async (route) => {
      const headers = {
        "access-control-allow-origin": "*",
        "access-control-allow-headers": "*",
        "access-control-allow-methods": "*",
      };
      if (route.request().method() === "OPTIONS") return route.fulfill({ status: 200, headers });
      this.calls++;
      return route.fulfill({ status: 200, headers, contentType: "application/json", body: JSON.stringify(this.body()) });
    });
  }
}

// ---------- Lesing av siden ----------

export interface Snapshot {
  /** Et hjul går nå. */
  spinning: boolean;
  /** Navnet som ligger under pekeren på hvert hjul, lest fra plasseringen på skjermen. */
  wheels: (string | null)[];
  /** Navnene i resultatet som vises. */
  results: string[];
  status: string;
  /** Hentinger av fotballdata som ikke er ferdige. */
  pending: number;
  /** Hentinger av fotballdata som er startet. */
  polls: number;
}

/** Kjører i nettleseren. */
async function readPage(): Promise<Snapshot> {
  // setTimeout og requestAnimationFrame er styrt av testen. MessageChannel er ekte,
  // og slipper React til slik at det siste er tegnet før vi leser.
  for (let i = 0; i < 6; i++) {
    await new Promise<void>((done) => {
      const channel = new MessageChannel();
      channel.port1.onmessage = () => {
        channel.port1.close();
        done();
      };
      channel.port2.postMessage(0);
    });
  }

  const all = (selector: string, root: ParentNode = document) => [...root.querySelectorAll<HTMLElement>(selector)];
  const text = (el: Element | null | undefined) => (el?.textContent ?? "").replace(/\s+/g, " ").trim();
  const nameOf = (el: HTMLElement) => {
    const shown = text(el).replace(/^🥃\s*/u, "");
    const full = el.dataset.navn ?? (el.getAttribute("title") || shown);
    // Det som står på skjermen, må være begynnelsen på det fulle navnet.
    const visible = shown.replace(/…$/, "").trim();
    return full.startsWith(visible) ? full : `${shown} (data sier ${full})`;
  };
  /** Navnet som dekker x. Ligger flere der, gjelder det som er nærmest midten. */
  const nameAt = (x: number, names: HTMLElement[]) => {
    let best: HTMLElement | null = null;
    let bestDistance = Infinity;
    for (const el of names) {
      const r = el.getBoundingClientRect();
      if (r.width === 0 || x < r.left || x > r.right) continue;
      const distance = Math.abs((r.left + r.right) / 2 - x);
      if (distance < bestDistance) [best, bestDistance] = [el, distance];
    }
    return best ? nameOf(best) : null;
  };
  const centerX = (el: Element) => {
    const r = el.getBoundingClientRect();
    return (r.left + r.right) / 2;
  };

  const football = (window as unknown as { __football?: { started: number; done: number } }).__football;
  const counters = { pending: football ? football.started - football.done : 0, polls: football?.started ?? 0 };

  const root = document.querySelector<HTMLElement>('[data-testid="spill"]');
  if (root) {
    return {
      spinning: root.dataset.fase === "spinner",
      wheels: all('[data-testid="hjul"]').map((wheel) => {
        const pointer = wheel.querySelector('[data-testid="hjul-peker"]') ?? wheel;
        return nameAt(centerX(pointer), all('[data-testid="hjul-navn"]', wheel));
      }),
      results: all('[data-testid="resultat-navn"]').map(nameOf),
      status: text(document.querySelector('[data-testid="status"]')),
      ...counters,
    };
  }

  // Gammel app.
  const wheels = all(".h-24.w-full.overflow-hidden");
  const results = all(".animate-scale-in > div.text-3xl").map(nameOf);
  const status = text(document.querySelector("div.rounded-full.text-lg.font-semibold"));
  // Statusteksten skjuler spinnet når spillet er stoppet eller et mål vises. Da røper båndet det:
  // det er flyttet fra start, og resultatet er tømt.
  const moved = wheels.some((wheel) => {
    const first = wheel.querySelector(":scope > .flex > div");
    return first !== null && centerX(first) < centerX(wheel) - 1;
  });
  return {
    spinning: /Spinner/.test(status) || (moved && results.length === 0),
    wheels: wheels.map((wheel) => nameAt(centerX(wheel), all(":scope > .flex > div", wheel))),
    results,
    status,
    ...counters,
  };
}

// ---------- Betjening av spillet ----------

export interface OpenOptions {
  names?: string[];
  /** Sekunder. */
  minTime?: number;
  maxTime?: number;
  maxWheels?: number;
  theme?: string;
  /** Råverdier rett i localStorage, også ugyldige. Overstyrer feltene over. */
  storage?: Record<string, string>;
  /** Frø for Math.random i nettleseren. */
  seed?: number;
}

export interface Spin {
  /** Testtid i ms da spinnet ble sett første gang, og da det var ferdig. */
  start: number;
  end: number | null;
  /** Siste avleste navn under pekeren for hvert hjul. */
  wheels: (string | null)[];
}

export const START_TIME = new Date("2027-01-15T20:00:00+01:00");

/** Styrer spillet og klokken, og noterer hvert spinn som vises. */
export class Game {
  /** Styrt tid siden siden ble åpnet, i ms. */
  time = 0;
  spins: Spin[] = [];
  private mouse = 0;

  constructor(readonly page: Page) {}

  async open(options: OpenOptions = {}) {
    const storage: Record<string, string> = {};
    if (options.names) storage["shotterud-names"] = JSON.stringify(options.names);
    if (options.minTime !== undefined) storage["shotterud-minTime"] = String(options.minTime);
    if (options.maxTime !== undefined) storage["shotterud-maxTime"] = String(options.maxTime);
    if (options.maxWheels !== undefined) storage["shotterud-maxWheels"] = String(options.maxWheels);
    if (options.theme) storage["shotterud-theme"] = options.theme;
    Object.assign(storage, options.storage);

    await this.page.addInitScript(
      ({ storage, seed }) => {
        // Bare første gang, slik at det appen selv lagrer, overlever en oppdatering av siden.
        const loads = Number(localStorage.getItem("e2e-lastinger") ?? "0");
        localStorage.setItem("e2e-lastinger", String(loads + 1));
        if (loads === 0) for (const [key, value] of Object.entries(storage)) localStorage.setItem(key, value);

        // Fast tilfeldighet (mulberry32), med ny rekke for hver lasting.
        let a = (seed + loads * 7919) >>> 0;
        Math.random = () => {
          a = (a + 0x6d2b79f5) >>> 0;
          let t = a;
          t = Math.imul(t ^ (t >>> 15), t | 1);
          t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
          return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };

        // Teller hentinger av fotballdata, slik at testen kan vente til svaret er lest av appen.
        const football = { started: 0, done: 0 };
        (window as unknown as { __football: typeof football }).__football = football;
        const realFetch = window.fetch.bind(window);
        window.fetch = async (input, init) => {
          const url = input instanceof Request ? input.url : String(input);
          if (!url.includes("/functions/v1/football-live")) return realFetch(input, init);
          football.started++;
          try {
            const response = await realFetch(input, init);
            const body = await response.text();
            return new Response(body, { status: response.status, headers: response.headers });
          } finally {
            football.done++;
          }
        };
      },
      { storage, seed: options.seed ?? 1 },
    );
    // Klokken går litt før den stilles. Den må derfor starte tidligere enn den skal stå.
    await this.page.clock.install({ time: START_TIME.getTime() - 60_000 });
    await this.page.clock.pauseAt(START_TIME);
    await this.page.goto("/");
    await this.sample();
  }

  async reload() {
    await this.page.reload();
    await this.sample();
  }

  /** Leser siden og noterer om et spinn har startet, går eller er ferdig. */
  async sample(): Promise<Snapshot> {
    let now = await this.page.evaluate(readPage);
    if (now.pending > 0) {
      // Svaret kommer i ekte tid mens klokken i siden står.
      await expect.poll(async () => (now = await this.page.evaluate(readPage)).pending, { intervals: [10] }).toBe(0);
    }
    let last = this.spins.at(-1);
    if (now.spinning && (!last || last.end !== null)) {
      last = { start: this.time, end: null, wheels: [] };
      this.spins.push(last);
    }
    if (last && (now.spinning || last.end === null || now.results.length > 0)) {
      // Den gamle appen fjerner hjul 2 og 3 når runden er over. Da gjelder siste avlesning før det.
      now.wheels.forEach((name, i) => (last.wheels[i] = name));
    }
    if (last && last.end === null && !now.spinning) last.end = this.time;
    return now;
  }

  /** Flytter klokken fram i små steg. Hvert steg gir én ny tegning av hjulet. */
  async advance(ms: number): Promise<Snapshot> {
    const goal = this.time + ms;
    let now = await this.sample();
    while (this.time < goal) {
      const step = Math.min(now.spinning ? 250 : 500, goal - this.time);
      await this.page.clock.fastForward(step);
      this.time += step;
      now = await this.sample();
    }
    return now;
  }

  /** Flytter klokken fram til vilkåret stemmer. Gir null når det ikke skjer innen maxMs. */
  async advanceUntil(condition: (now: Snapshot) => boolean, maxMs: number): Promise<Snapshot | null> {
    const limit = this.time + maxMs;
    let now = await this.sample();
    while (!condition(now)) {
      if (this.time >= limit) return null;
      now = await this.advance(now.spinning ? 250 : 500);
    }
    return now;
  }

  /** Går fram til neste spinn starter. */
  async untilSpin(maxMs = 60_000): Promise<Snapshot> {
    const before = this.spins.length;
    const now = await this.advanceUntil(() => this.spins.length > before, maxMs);
    if (!now) throw new Error(`Ingen spinn startet innen ${maxMs / 1000} s`);
    return now;
  }

  /** Går fram til runden som spinner er ferdig og resultatet vises. */
  async untilResult(maxMs = 15_000): Promise<Snapshot> {
    const now = await this.advanceUntil((s) => !s.spinning && s.results.length > 0, maxMs);
    if (!now) throw new Error(`Ikke noe resultat innen ${maxMs / 1000} s. Status: ${(await this.sample()).status}`);
    return now;
  }

  /** Setter av tid til neste henting av fotballdata er ferdig og lest. */
  async untilPoll(maxMs = 130_000): Promise<void> {
    const before = (await this.sample()).polls;
    if (!(await this.advanceUntil((s) => s.polls > before, maxMs))) {
      throw new Error(`Fotballdata ble ikke hentet innen ${maxMs / 1000} s`);
    }
  }

  // ----- Knapper -----

  /** Klikker etter å ha rørt musen, siden knappene kan være skjult når spillet går. */
  async press(target: Locator) {
    this.mouse = (this.mouse + 1) % 50;
    await this.page.mouse.move(300 + this.mouse * 7, 500 + this.mouse * 3);
    await target.click();
    await this.advance(20);
  }

  startButton() {
    return this.page.getByRole("button", { name: "Start", exact: true });
  }

  async start() {
    await this.press(this.startButton());
  }

  async stop() {
    await this.press(this.page.getByRole("button", { name: "Stopp", exact: true }));
  }

  fullscreenButton() {
    return this.page
      .getByRole("button", { name: /fullskjerm/i })
      .or(this.page.locator("button:has(> svg.lucide-maximize), button:has(> svg.lucide-minimize)"));
  }

  /** Sant når knappen viser at fullskjerm er på. */
  async fullscreenShown(): Promise<boolean> {
    return this.fullscreenButton().evaluate((el) => {
      const label = el.getAttribute("aria-label");
      return label ? /avslutt/i.test(label) : el.querySelector("svg.lucide-minimize") !== null;
    });
  }

  // ----- Innstillinger -----

  private settingsHeading() {
    return this.page.getByRole("heading", { name: /innstillinger/i });
  }

  async openSettings() {
    await this.press(
      this.page
        .getByRole("button", { name: "Innstillinger", exact: true })
        .or(this.page.locator("button:has(> svg.lucide-settings)"))
        .first(),
    );
    await expect(this.settingsHeading().first()).toBeVisible();
  }

  async closeSettings() {
    const oldClose = this.page.locator("h2 + button:has(> svg.lucide-x)");
    const isNew = (await this.page.locator('[data-testid="spill"]').count()) > 0;
    if (isNew) {
      await closeWithEsc(this.page);
      await this.advance(20);
    } else {
      await this.press(oldClose);
    }
    await expect(this.settingsHeading()).toHaveCount(0);
  }

  /** Innstillingene må være åpne. */
  async setMaxWheels(count: number) {
    const name = new RegExp(`^${count}( hjul)?$`);
    await this.press(this.page.getByRole("button", { name }).or(this.page.getByRole("radio", { name })).first());
  }

  /** Innstillingene må være åpne. */
  async removePerson(name: string) {
    const named = this.page.getByRole("button", { name: new RegExp(`^(slett|fjern) ${name}$`, "i") });
    const old = this.page.locator(`div:has(> span:text-is("${name}")) > button:has(> svg.lucide-trash2, > svg.lucide-trash-2)`);
    await this.press(named.or(old).first());
  }

  // ----- Historikk -----

  /** Antall shots per navn. Bare dem som har fått minst én. */
  async shotCounts(): Promise<Record<string, number>> {
    return this.page.evaluate(() => {
      const counts: Record<string, number> = {};
      const list = document.querySelector('[data-testid="spill"]');
      if (list) {
        document.querySelectorAll<HTMLElement>('[data-testid="toppliste-rad"]').forEach((row) => {
          const shots = Number(row.dataset.antall);
          if (shots !== 0) counts[row.dataset.navn ?? ""] = shots;
        });
      } else {
        document.querySelectorAll(".backdrop-blur-md .flex-wrap > span").forEach((pill) => {
          const name = (pill.textContent ?? "").replace(/\s*(\(\d+\))?\s*$/, "");
          counts[name] = (counts[name] ?? 0) + 1;
        });
      }
      return counts;
    });
  }

  async totalShots(): Promise<number> {
    return Object.values(await this.shotCounts()).reduce((sum, n) => sum + n, 0);
  }

  /** De siste trekningene, nyeste runde først. */
  async latestDraws(count: number): Promise<string[]> {
    return this.page.evaluate((count) => {
      const isNew = document.querySelector('[data-testid="spill"]') !== null;
      const rows = isNew
        ? [...document.querySelectorAll<HTMLElement>('[data-testid="siste-trekning"]')].map((el) => el.dataset.navn ?? "")
        : [...document.querySelectorAll(".backdrop-blur-md .flex-wrap > span")].map((el) =>
            (el.textContent ?? "").replace(/\s*(\(\d+\))?\s*$/, ""),
          );
      return rows.slice(0, count);
    }, count);
  }

  /** Trykker «Tøm historikk». Knappen kan ligge i listen eller i innstillingene. */
  async pressClearHistory() {
    // Resultatet dekker listen mens det vises.
    await this.advanceUntil((s) => s.results.length === 0, 21_000);
    const button = this.page.getByRole("button", { name: /tøm historikk/i }).first();
    if (!(await button.isVisible())) await this.openSettings();
    await this.press(button);
  }

  /** Svarer på spørsmålet som kommer etter «Tøm historikk». */
  async answerClearHistory(yes: boolean) {
    const dialog = this.page.getByRole("alertdialog");
    await this.press(dialog.getByRole("button", { name: yes ? /tøm/i : /avbryt/i }));
    await expect(dialog).toHaveCount(0);
  }

  /** Tidspunktene i den lagrede historikken. */
  async storedHistoryTimes(): Promise<number[]> {
    return this.page.evaluate(() => {
      const raw = localStorage.getItem("shotterud-history");
      return raw ? (JSON.parse(raw).entries as { at: number }[]).map((e) => e.at) : [];
    });
  }
}

// ---------- Fixture ----------

interface Fixtures {
  log: PageLog;
  football: FootballMock;
  game: Game;
}

export const test = base.extend<Fixtures>({
  // Ekstra sperre: rutene under gjelder ikke mens en side lukkes. Alt utenom localhost går til en port
  // der ingen svarer.
  proxy: { server: "http://127.0.0.1:9", bypass: "localhost,127.0.0.1" },
  log: [
    async ({ context }, use) => {
      const log: PageLog = { consoleErrors: [], pageErrors: [], blocked: [] };
      // Ingenting slipper ut av maskinen. Det gjelder også Realtime over WebSocket, som aldri får svar.
      await context.route(
        (url) => !isLocal(url.href),
        (route) => {
          log.blocked.push(route.request().url());
          return route.abort("blockedbyclient");
        },
      );
      await context.routeWebSocket(
        (url) => !isLocal(url.href),
        (socket) => {
          log.blocked.push(socket.url());
        },
      );
      context.on("console", (message) => {
        if (message.type() !== "error") return;
        const source = message.location().url;
        // Nettleserens egen melding om en adresse testen har stengt, er ikke en feil i appen.
        if (source && !isLocal(source) && /Failed to load resource/.test(message.text())) return;
        log.consoleErrors.push(message.text());
      });
      context.on("weberror", (error) => log.pageErrors.push(error.error().message));
      await use(log);
    },
    { auto: true },
  ],
  football: [
    // Avhenger av log, slik at denne ruten legges til sist og dermed gjelder først.
    async ({ context, log: _log }, use) => {
      const football = new FootballMock();
      await football.install(context);
      await use(football);
    },
    { auto: true },
  ],
  game: async ({ page }, use) => {
    await use(new Game(page));
  },
});

export function expectNoErrors(log: PageLog) {
  expect(log.pageErrors, "feil i siden").toEqual([]);
  expect(log.consoleErrors, "feil i konsollen").toEqual([]);
}

/** Oppdiktede navn, alle ulike. */
export function makeNames(count: number): string[] {
  const first = ["Ada", "Birk", "Celine", "Didrik", "Embla", "Falk", "Gry", "Hauk", "Idun", "Jarle", "Kaja", "Loke"];
  return Array.from({ length: count }, (_, i) => first[i % first.length] + (i < first.length ? "" : ` ${Math.floor(i / first.length) + 1}`));
}

/**
 * Lukker dialogen med Esc. Radix overser tasten de første millisekundene etter at dialogen er åpnet,
 * så det trykkes igjen så lenge den står oppe. At ett trykk er nok ellers, testes i SettingsPanel.test.tsx
 * og SummaryDialog.test.tsx.
 */
export async function closeWithEsc(page: Page) {
  const dialog = page.getByRole("dialog");
  await expect(dialog).toHaveCount(1);
  await expect(async () => {
    if (await dialog.count()) await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0, { timeout: 500 });
  }).toPass({ timeout: 10_000 });
}
