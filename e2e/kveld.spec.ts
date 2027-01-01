// Hele kvelden: fire timer med falsk klokke mot bygget.
// En observatør i siden noterer hver fase og hvert resultat i det øyeblikket de vises. Fasiten for
// topplisten regnes ut her i testen fra det som ble vist, og sammenlignes med topplisten og lagringen.
import type { Page } from "@playwright/test";
import { expect, expectNoErrors, makeNames, test, type Game } from "./hjelp";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const MIN_WAIT = 60;
const MAX_WAIT = 240;

/** Så lenge kan hver fase vare, med slingring for stegene testen går i. */
const LONGEST: Record<string, number> = {
  venter: MAX_WAIT * 1000 + 10_000, varsler: 10_000 + 4000, spinner: 7500 + 2000, viser: 8000 + 3000,
};
const STEP: Record<string, number> = { stoppet: 10_000, venter: 10_000, varsler: 2000, spinner: 750, viser: 1500 };

const OUTCOMES: Record<string, string> = {
  "tar en shot": "shot", "deler ut en shot": "del", "drikker vann": "vann", "slipper unna": "slipp", "alle drikker": "alle",
};

interface Draw {
  name: string;
  outcome: string;
}
interface PhaseLog {
  fase: string;
  /** Det som sto i statusfeltet, med vinnerne for skjermleser. */
  status: string;
}
interface Probe {
  phases: PhaseLog[];
  /** Overlegget med vinnerne, én gang per runde. */
  overlays: Draw[][];
  goals: string[];
  /** Timere som er i gang. Sant når Supabase-klienten har satt den. */
  live: Map<string, boolean>;
  setHidden: (hidden: boolean) => void;
}

/** Legges inn etter at siden er åpnet, oppå den falske klokken. */
const installProbe = (page: Page) =>
  page.evaluate(() => {
    const live = new Map<string, boolean>();
    const w = window as unknown as Record<string, (...args: unknown[]) => unknown>;
    let hidden = false;
    let held: FrameRequestCallback[] = [];
    for (const [set, clear, once] of [
      ["setTimeout", "clearTimeout", true], ["setInterval", "clearInterval", false],
      ["requestAnimationFrame", "cancelAnimationFrame", true],
    ] as const) {
      const [realSet, realClear] = [w[set].bind(window), w[clear].bind(window)];
      w[set] = (fn, ...rest) => {
        // Nettleseren tegner ikke i en skjult fane.
        if (hidden && set === "requestAnimationFrame") return -held.push(fn as FrameRequestCallback);
        const id = realSet((...args: unknown[]) => {
          if (once) live.delete(`${set}${id}`);
          (fn as (...a: unknown[]) => void)(...args);
        }, ...rest);
        // Klienten ligger i en egen fil i bygget, client-<hash>.js.
        live.set(`${set}${id}`, set !== "requestAnimationFrame" && /\/client-[^/]+\.js/.test(new Error().stack ?? ""));
        return id;
      };
      w[clear] = (id) => {
        if (set === "requestAnimationFrame" && (id as number) < 0) {
          held[-(id as number) - 1] = () => {};
          return;
        }
        live.delete(`${set}${id}`);
        return realClear(id);
      };
    }
    Object.defineProperty(document, "hidden", { configurable: true, get: () => hidden });
    Object.defineProperty(document, "visibilityState", { configurable: true, get: () => (hidden ? "hidden" : "visible") });

    const probe: Probe = {
      phases: [], overlays: [], goals: [], live,
      setHidden: (value) => {
        hidden = value;
        document.dispatchEvent(new Event("visibilitychange"));
        if (hidden) return;
        const frames = held;
        held = [];
        frames.forEach((fn) => requestAnimationFrame(fn));
      },
    };
    (window as unknown as { __kveld: Probe }).__kveld = probe;

    const root = document.querySelector<HTMLElement>('[data-testid="spill"]')!;
    const byId = (id: string) => root.querySelector<HTMLElement>(`[data-testid="${id}"]`);
    let [fase, overlay, goal] = [root.dataset.fase, byId("resultat"), byId("mål")];
    new MutationObserver(() => {
      if (root.dataset.fase !== fase) {
        fase = root.dataset.fase;
        probe.phases.push({ fase: fase!, status: byId("status")!.textContent! });
      }
      if (byId("resultat") !== overlay) {
        overlay = byId("resultat");
        if (overlay) {
          const names = [...overlay.querySelectorAll<HTMLElement>('[data-testid="resultat-navn"]')];
          const texts = [...overlay.querySelectorAll('[data-testid="resultat-utfall"]')];
          probe.overlays.push(names.map((el, i) => ({ name: el.dataset.navn!, outcome: texts[i].textContent! })));
        }
      }
      if (byId("mål") !== goal) {
        goal = byId("mål");
        if (goal) probe.goals.push(goal.textContent!);
      }
    }).observe(root, { attributes: true, attributeFilter: ["data-fase"], childList: true, subtree: true });
  });

const readProbe = (page: Page) =>
  page.evaluate(() => {
    const { phases, overlays, goals } = (window as unknown as { __kveld: Probe }).__kveld;
    return { phases, overlays, goals };
  });

interface Person {
  name: string;
  paused: boolean;
  removed: boolean;
  shots: number;
}

interface Usage {
  at: number;
  /** Timere appen har satt selv. */
  own: number;
  /** Alle, også Supabase-klientens egne når den prøver å koble til igjen. */
  timers: number;
  nodes: number;
}

/** Går gjennom kvelden og fører regnskap ved siden av appen. */
class Evening {
  people: Person[];
  usage: Usage[] = [];
  phase = "stoppet";
  hidden = false;
  private inPhaseSince = 0;
  private logLength = 0;
  private activeAtSpin: Person[] = [];
  rounds: Draw[][] = [];

  constructor(readonly page: Page, readonly game: Game, names: string[]) {
    this.people = names.map((name) => ({ name, paused: false, removed: false, shots: 0 }));
  }

  find = (name: string) => this.people.find((p) => p.name === name && !p.removed)!;

  /** Leser det som er nytt siden sist. */
  async sync() {
    const read = () =>
      this.page.evaluate(async (from) => {
        // React tegner i egne oppgaver på en ekte MessageChannel. Slipp dem til først.
        for (let i = 0; i < 4; i++) {
          await new Promise<void>((done) => {
            const channel = new MessageChannel();
            channel.port1.onmessage = () => {
              channel.port1.close();
              done();
            };
            channel.port2.postMessage(0);
          });
        }
        const { __kveld: probe, __football: f } = window as unknown as {
          __kveld: Probe; __football: { started: number; done: number };
        };
        return {
          fresh: probe.phases.slice(from),
          pending: f.started - f.done,
          timers: probe.live.size,
          own: [...probe.live.values()].filter((supabase) => !supabase).length,
          // Antall hjul, kampene og lengden på listen varierer fra runde til runde.
          nodes: [...document.querySelectorAll("*")].filter((el) => !el.closest("[data-testid=hjul], .s-kamper, .s-rad")).length,
        };
      }, this.logLength);
    let now = await read();
    if (now.pending) await expect.poll(async () => (now = await read()).pending, { intervals: [5] }).toBe(0);
    for (const entry of now.fresh) this.follow(entry);
    this.logLength += now.fresh.length;
    return now;
  }

  private follow({ fase, status }: PhaseLog) {
    if (fase === "spinner") this.activeAtSpin = this.people.filter((p) => !p.removed && !p.paused);
    if (fase === "viser" && status.startsWith("Hjul")) {
      const draws = status.slice(status.indexOf(": ") + 2).split(". ").map((line) => {
        const [name, text] = line.split(", ");
        return { name, outcome: OUTCOMES[text] };
      });
      this.rounds.push(draws);
      for (const { name, outcome } of draws) {
        // Navnet er låst da spinnet startet, og kan være endret siden.
        const winner = this.activeAtSpin.find((p) => p.name === name || this.oldNames.get(p) === name);
        expect(winner, `${name} var ikke med da hjulet startet`).toBeDefined();
        const drinkers = outcome === "shot" ? [winner!] : outcome === "alle" ? this.activeAtSpin : [];
        for (const p of drinkers) p.shots++;
      }
    }
    this.phase = fase;
    this.inPhaseSince = this.game.time;
  }
  readonly oldNames = new Map<Person, string>();

  async jump(ms: number) {
    await this.page.clock.fastForward(ms);
    this.game.time += ms;
    return this.sync();
  }

  /** Ett steg videre. Feiler når en fase varer lenger enn den kan. */
  async step(max = Infinity) {
    const { own, timers, nodes } = await this.jump(Math.min(STEP[this.phase], max));
    if (this.phase === "venter" && this.game.time - this.inPhaseSince > 25_000) this.usage.push({ at: this.game.time, own, timers, nodes });
    const limit = LONGEST[this.phase];
    if (limit && this.game.time - this.inPhaseSince > limit) {
      throw new Error(`Spillet henger i «${this.phase}» etter ${Math.round(this.game.time / MINUTE)} minutter`);
    }
  }

  async until(time: number) {
    while (this.game.time < time) await this.step(time - this.game.time);
  }

  async untilPhase(phase: string) {
    const from = this.logLength;
    // Vent på at fasen starter, ikke at den alt er halvveis.
    while (this.phase !== phase || this.logLength === from) {
      if (this.phase === "stoppet") throw new Error(`Spillet er stoppet og kommer aldri til «${phase}»`);
      await this.step();
    }
  }

  async setHidden(hidden: boolean) {
    await this.page.evaluate((h) => (window as unknown as { __kveld: Probe }).__kveld.setHidden(h), hidden);
    await this.sync();
  }

  // ----- Endringer gjennom innstillingene -----

  async settings(change: () => Promise<void>) {
    await this.game.openSettings();
    await change();
    await this.game.closeSettings();
    await this.sync();
  }

  async pause(...names: string[]) {
    await this.settings(async () => {
      for (const name of names) {
        await this.game.press(this.page.getByRole("switch", { name: `Pause ${name}`, exact: true }));
        this.find(name).paused = !this.find(name).paused;
      }
    });
  }

  async rename(from: string, to: string) {
    await this.settings(async () => {
      await this.game.press(this.page.getByRole("button", { name: `Rediger ${from}`, exact: true }));
      await this.page.getByLabel(`Nytt navn for ${from}`).fill(to);
      await this.page.keyboard.press("Enter");
      await expect(this.page.getByRole("button", { name: `Rediger ${to}`, exact: true })).toBeVisible();
      const person = this.find(from);
      this.oldNames.set(person, from);
      person.name = to;
    });
  }

  async remove(name: string) {
    await this.settings(async () => {
      await this.game.removePerson(name);
      this.find(name).removed = true;
    });
  }

  async add(...names: string[]) {
    await this.settings(async () => {
      await this.page.getByLabel("Legg til navn").fill(names.join("\n"));
      await this.game.press(this.page.getByRole("button", { name: "Legg til", exact: true }));
      for (const name of names) this.people.push({ name, paused: false, removed: false, shots: 0 });
    });
  }

  async wheels(count: number) {
    await this.settings(() => this.game.setMaxWheels(count));
  }

  async stop() {
    await this.game.stop();
    await this.sync();
  }

  async start() {
    await this.game.start();
    await this.sync();
  }

  // ----- Kontroll -----

  /** Alt som ble vist, skal være likt i historikken, på topplisten og i antall spinn. */
  async checkBooks() {
    const stored = await this.page.evaluate(() => JSON.parse(localStorage.getItem("shotterud-history")!)) as {
      spins: number; entries: { roundId: string; name: string; outcome: string }[];
    };
    const byRound: Draw[][] = [];
    let last = "";
    for (const { roundId, name, outcome } of [...stored.entries].reverse()) {
      if (roundId !== last) byRound.push([]);
      last = roundId;
      byRound.at(-1)!.push({ name, outcome });
    }
    expect(byRound, "trekningene i historikken er de som ble vist").toEqual(this.rounds);
    expect(stored.spins, "antall spinn").toBe(this.rounds.length);

    const expected = this.people.filter((p) => !p.removed || p.shots).map((p) => [p.name, p.shots]).sort();
    const shown = await this.page.getByTestId("toppliste-rad").evaluateAll((rows) =>
      rows.map((el) => [(el as HTMLElement).dataset.navn!, Number((el as HTMLElement).dataset.antall)]).sort(),
    );
    expect(shown, "topplisten").toEqual(expected);
  }

  /** Sammenligner første og siste time. */
  checkGrowth() {
    const most = (from: number, to: number, key: "own" | "timers" | "nodes") =>
      Math.max(...this.usage.filter((u) => u.at >= from && u.at <= to).map((u) => u[key]));
    const end = this.game.time;
    expect(most(end - HOUR, end, "own"), "timere").toBeLessThanOrEqual(most(0, HOUR, "own"));
    // Spillet, rommet, rolig skjerm og kampene har én hver. Den femte er nedtellingen.
    expect(most(0, end, "own"), "timere samtidig").toBeLessThanOrEqual(5);
    // Nettet er stengt i testen, så klienten prøver å koble til hele kvelden.
    expect(most(0, end, "timers"), "timere med Supabase").toBeLessThanOrEqual(12);
    expect(most(end - HOUR, end, "nodes"), "noder").toBeLessThanOrEqual(most(0, HOUR, "nodes"));
  }

  async checkSummary() {
    await this.settingsToSummary();
    const dialog = this.page.getByTestId("oppsummering");
    await expect(dialog).toBeVisible();
    const value = (label: string) => dialog.locator("div:has(> dt)", { hasText: label }).locator("dd").first();
    await expect(value("Antall spinn")).toHaveText(String(this.rounds.length));
    await expect(value("Varighet")).toContainText("4 t");
    const most = Math.max(...this.people.map((p) => p.shots));
    for (const p of this.people.filter((p) => p.shots === most)) await expect(value("Flest shots")).toContainText(p.name);
  }

  private async settingsToSummary() {
    await this.game.openSettings();
    await this.game.press(this.page.getByRole("button", { name: "Avslutt kvelden" }));
  }
}

const SETTINGS = {
  "shotterud-settings": JSON.stringify({
    warning: true,
    outcomes: {
      shot: { on: true, weight: 4 }, del: { on: true, weight: 2 }, vann: { on: true, weight: 2 },
      slipp: { on: true, weight: 1 }, alle: { on: true, weight: 1 },
    },
  }),
};

async function open(page: Page, game: Game, options: { theme?: string; seed: number; storage?: Record<string, string> }) {
  const names = makeNames(20);
  await game.open({
    names, minTime: MIN_WAIT, maxTime: MAX_WAIT, maxWheels: 3, theme: options.theme, seed: options.seed,
    storage: { ...SETTINGS, ...options.storage },
  });
  await installProbe(page);
  const evening = new Evening(page, game, names);
  await evening.sync();
  return evening;
}

test.describe("Hele kvelden", () => {
  test.setTimeout(120_000);

  test("fire timer med pauser, endringer, stopp og start, og skjult fane", async ({ game, page, log }) => {
    const evening = await open(page, game, { seed: 41 });
    const at = (minutes: number) => evening.until(minutes * MINUTE);
    await evening.start();

    await test.step("første time: pause og nytt navn midt i et spinn", async () => {
      await at(10);
      await evening.untilPhase("venter");
      await evening.pause("Ada", "Birk");
      await at(25);
      await evening.untilPhase("spinner");
      await evening.rename("Celine", "Celina");
      await at(40);
      await evening.untilPhase("spinner");
      await evening.pause("Didrik", "Embla");
      await evening.untilPhase("venter");
      await evening.checkBooks();
    });

    await test.step("andre time: stopp og start", async () => {
      await at(62);
      await evening.untilPhase("spinner");
      await evening.stop();
      await evening.start();
      await at(70);
      await evening.untilPhase("viser");
      await evening.stop();
      const before = evening.rounds.length;
      await at(85);
      expect(evening.rounds.length, "ingen spinn mens spillet er stoppet").toBe(before);
      expect(evening.phase).toBe("stoppet");
      await evening.start();
      await evening.untilPhase("venter");
      await evening.game.press(page.getByRole("button", { name: "Spinn nå" }));
      await evening.sync();
      expect(evening.phase).toBe("spinner");
    });

    await test.step("skjult fane: timerne går én gang i minuttet", async () => {
      await at(100);
      await evening.untilPhase("venter");
      await evening.setHidden(true);
      const before = evening.rounds.length;
      for (let i = 0; i < 20; i++) await evening.jump(MINUTE);
      await evening.setHidden(false);
      const during = evening.rounds.length - before;
      expect(during, "spillet går videre i skjult fane").toBeGreaterThanOrEqual(2);
      expect(during).toBeLessThanOrEqual(10);
      await evening.untilPhase("venter");
      await evening.checkBooks();
    });

    await test.step("PC-en sover i 20 minutter: høyst ett spinn tas igjen", async () => {
      await at(130);
      await evening.untilPhase("venter");
      await evening.setHidden(true);
      const before = evening.rounds.length;
      await evening.jump(20 * MINUTE);
      await evening.setHidden(false);
      await evening.jump(20);
      expect(["varsler", "spinner"], "det forfalte spinnet starter").toContain(evening.phase);
      const back = game.time;
      await evening.untilPhase("venter");
      expect(evening.rounds.length - before).toBe(1);
      await evening.until(back + MIN_WAIT * 1000);
      expect(evening.rounds.length - before, "ikke flere spinn på rad").toBe(1);
    });

    await test.step("tredje time: sletting og nye deltakere", async () => {
      await at(160);
      await evening.untilPhase("venter");
      await evening.remove("Falk");
      await evening.add("Nora", "Odd");
      await at(168);
      await evening.untilPhase("spinner");
      await evening.remove("Gry");
      await evening.wheels(1);
      await evening.untilPhase("spinner");
      await evening.untilPhase("viser");
      expect(evening.rounds.at(-1), "ett hjul fra neste runde").toHaveLength(1);
      await evening.wheels(3);
      await evening.pause("Ada", "Birk", "Didrik", "Embla");
    });

    await at(240);
    await evening.untilPhase("venter");
    await evening.checkBooks();
    expect(evening.rounds.length).toBeGreaterThan(55);
    expect(new Set(evening.rounds.map((r) => r.length)), "ett, to og tre hjul").toEqual(new Set([1, 2, 3]));
    expect(new Set(evening.rounds.flat().map((d) => d.outcome)).size, "alle utfall").toBe(5);
    evening.checkGrowth();

    // Vinnerne sto også stort over skjermen, bortsett fra når fanen var skjult.
    const { overlays } = await readProbe(page);
    const shown = evening.rounds.map((r) => JSON.stringify(r));
    let next = 0;
    for (const overlay of overlays) {
      const text = JSON.stringify(overlay.map(({ name, outcome }) => ({ name, outcome: OUTCOMES[outcome] })));
      next = shown.indexOf(text, next) + 1;
      expect(next, `overlegget viste noe annet enn trekningen: ${text}`).toBeGreaterThan(0);
    }
    expect(overlays.length).toBeGreaterThanOrEqual(evening.rounds.length - 11);

    await evening.checkSummary();
    expectNoErrors(log);
  });

  test("fire timer med fotballtema: hvert mål gir ett spinn", async ({ game, page, football, log }) => {
    football.matches = [
      { id: 1, home: "Norge", away: "Brasil", score: [1, 0], minute: 20 },
      { id: 2, home: "Spania", away: "Japan", score: null, status: "TIMED" },
      { id: 3, home: "Italia", away: "USA", score: [0, 0], minute: 5 },
      { id: 4, home: "Mexico", away: "England", score: [0, 0], minute: 5 },
    ];
    const evening = await open(page, game, {
      theme: "fotballvm", seed: 42,
      // Mexico mot England er valgt bort og skal ikke gi spinn.
      storage: { "shotterud-football": JSON.stringify([{ id: 4, at: new Date("2027-01-15T19:00:00Z").getTime() }]) },
    });
    const at = (minutes: number) => evening.until(minutes * MINUTE);
    const expected: string[] = [];
    await evening.start();
    /** Endrer stillingen. Neste henting melder fra. */
    const score = (id: number, home: number, away: number, ...lines: string[]) => {
      const match = football.matches.find((m) => m.id === id)!;
      match.score = [home, away];
      match.status = "IN_PLAY";
      expected.push(...lines);
    };
    const goals = async () => (await readProbe(page)).goals;
    const check = async (what: string) => {
      const seen = await goals();
      expect(seen, what).toHaveLength(expected.length);
      seen.forEach((text, i) => expect(text, what).toContain(expected[i]));
    };

    await at(5);
    await check("stillingen ved start gir ingen spinn");
    score(1, 2, 0, "Norge 2–0 Brasil");
    await at(12);
    await check("ett mål");

    score(1, 2, 2, "Norge 2–1 Brasil", "Norge 2–2 Brasil");
    await at(20);
    await check("to mål i samme henting");

    score(1, 2, 1);
    await at(25);
    await check("annullert mål");
    score(1, 3, 1, "Norge 3–1 Brasil");
    await at(32);
    await check("nytt mål etter annulleringen");

    score(4, 2, 1);
    await at(40);
    await check("kampen som er valgt bort");

    // Fanen skjules og vises igjen midt i spinnet. Da hentes kampene med en gang, og målene må i kø.
    await evening.untilPhase("spinner");
    score(3, 1, 1, "Italia 1–0 USA", "Italia 1–1 USA");
    await evening.setHidden(true);
    await evening.setHidden(false);
    expect(evening.phase).toBe("spinner");
    await at(50);
    await check("mål under et spinn");
    await evening.checkBooks();

    await evening.untilPhase("venter");
    await evening.stop();
    await at(60);
    score(3, 2, 1);
    await at(65);
    await evening.start();
    await at(72);
    await check("mål mens spillet var stoppet");

    await at(80);
    football.error = "Football API 429";
    await at(85);
    score(2, 1, 0, "Spania 1–0 Japan");
    football.error = null;
    await at(95);
    await check("første mål i en kamp som ikke hadde startet, etter et avbrudd i dataene");

    // Resten av kvelden: et mål hvert sjette minutt.
    let home = 1;
    for (let minute = 100; minute <= 220; minute += 6) {
      await at(minute);
      home++;
      score(2, home, 0, `Spania ${home}–0 Japan`);
    }
    await at(228);
    for (const match of football.matches) match.status = "FINISHED";
    await at(240);
    await evening.untilPhase("venter");
    await check("hele kvelden");

    const { phases } = await readProbe(page);
    const goalRounds = phases.filter((p, i) => p.fase === "spinner" && phases[i - 1]?.status.startsWith("Mål for"));
    expect(goalRounds.length, "antall målspinn").toBe(expected.length);
    expect(football.calls, "hentet omtrent hvert minutt").toBeGreaterThan(200);
    expect(football.calls).toBeLessThan(260);
    await evening.checkBooks();
    evening.checkGrowth();
    await evening.checkSummary();
    expectNoErrors(log);
  });
});

