// Feilene i del A av spesifikasjonen. Utfallet mot den gamle koden står i docs/FEIL-FOR-RETTING.md.
import { expect, expectNoErrors, makeNames, test, type Game } from "./hjelp";

const sorted = (names: (string | null)[]) => [...names].sort();

/** Spiller én runde og krever at hjul, resultat og historikk sier det samme. */
async function playAndCompare(game: Game, counts: Record<string, number>) {
  await game.untilSpin();
  const { results } = await game.untilResult();
  const spin = game.spins.at(-1)!;
  expect(spin.wheels, "navn under pekeren skal være likt resultatet").toEqual(results);
  expect(sorted(await game.latestDraws(results.length)), "historikken skal ha de samme navnene").toEqual(sorted(results));
  for (const name of results) counts[name] = (counts[name] ?? 0) + 1;
  expect(await game.shotCounts(), "antall per person").toEqual(counts);
  return results;
}

test.describe("A1: navnet under pekeren er vinneren", () => {
  for (const count of [1, 2, 3, 4, 6, 7, 11, 20, 60]) {
    test(`${count} deltakere, ett hjul`, async ({ game, log }) => {
      await game.open({ names: makeNames(count), minTime: 10, maxTime: 10, maxWheels: 1, seed: count });
      await game.start();
      const counts = {};
      for (let round = 0; round < 4; round++) await playAndCompare(game, counts);
      expectNoErrors(log);
    });

    test(`${count} deltakere, opptil tre hjul`, async ({ game, log }) => {
      await game.open({ names: makeNames(count), minTime: 10, maxTime: 10, maxWheels: 3, seed: 100 + count });
      await game.start();
      const counts = {};
      // Antall hjul er tilfeldig. Spill til det har vært så mange som mulig.
      const most = Math.min(3, count);
      let seen = 0;
      for (let round = 0; round < 20 && (round < 3 || seen < most); round++) {
        seen = Math.max(seen, (await playAndCompare(game, counts)).length);
      }
      expect(seen).toBeGreaterThanOrEqual(most);
      expectNoErrors(log);
    });
  }

  test("like lange navn", async ({ game }) => {
    const names = ["Anna", "Bodi", "Cleo", "Dina", "Emil", "Finn", "Gina"];
    await game.open({ names, minTime: 10, maxTime: 10, maxWheels: 1, seed: 201 });
    await game.start();
    const counts = {};
    for (let round = 0; round < 4; round++) await playAndCompare(game, counts);
  });

  test("veldig lange navn", async ({ game }) => {
    const names = [
      "Alexandrine Bartholomea Lilleengen den yngste av Fjellbygda",
      "Kristofferoliverbenjaminalexandersebastian",
      "Bo",
      "Wilhelmina Marie Storhaugsmoen",
      "Wilhelmina Marie Storhaugsmyra",
      "Øystein Ærlig Åsmundsen Østbye",
    ];
    await game.open({ names, minTime: 10, maxTime: 10, maxWheels: 1, seed: 202 });
    await game.start();
    const counts = {};
    for (let round = 0; round < 4; round++) await playAndCompare(game, counts);
  });
});

test.describe("A2: ingen nye spinn etter Stopp", () => {
  const names = makeNames(5);

  for (const delay of [0, 1000, 1700]) {
    test(`stopp ${delay} ms etter resultatet`, async ({ game, log }) => {
      await game.open({ names, minTime: 20, maxTime: 20, maxWheels: 1 });
      await game.start();
      await game.untilSpin();
      await game.untilResult();
      await game.advance(delay);
      await game.stop();
      await game.advance(120_000);
      expect(game.spins.length, "antall spinn").toBe(1);
      expect(await game.totalShots()).toBe(1);
      expectNoErrors(log);
    });
  }

  test("stopp midt i et spinn: spinnet fullføres og teller, og ingen nye starter", async ({ game, log }) => {
    await game.open({ names, minTime: 20, maxTime: 20, maxWheels: 1 });
    await game.start();
    await game.untilSpin();
    await game.advance(2000);
    await game.stop();
    await game.untilResult();
    await game.advance(120_000);
    expect(game.spins.length, "antall spinn").toBe(1);
    expect(await game.totalShots()).toBe(1);
    expectNoErrors(log);
  });

  test("stopp mens spillet venter", async ({ game }) => {
    await game.open({ names, minTime: 20, maxTime: 20, maxWheels: 1 });
    await game.start();
    await game.advance(15_000);
    await game.stop();
    await game.advance(120_000);
    expect(game.spins.length, "antall spinn").toBe(0);
    expect(await game.totalShots()).toBe(0);
  });
});

test.describe("A3: aldri mer enn én planlagt timer", () => {
  /** Tiden fra et resultat til neste spinn. Kortere enn minste ventetid betyr at en ekstra timer gikk. */
  function waits(game: Game): number[] {
    const list: number[] = [];
    for (let i = 1; i < game.spins.length; i++) {
      const end = game.spins[i - 1].end;
      if (end !== null) list.push((game.spins[i].start - end) / 1000);
    }
    return list;
  }

  async function expectSingleTimer(game: Game) {
    await game.advance(150_000);
    expect(game.spins.length, "spillet skal gå videre").toBeGreaterThan(3);
    // Ett sekund slingring for stegene testen går i.
    expect(Math.min(...waits(game)), "korteste ventetid mellom to spinn, i sekunder").toBeGreaterThanOrEqual(19);
  }

  test("stopp og start midt i et spinn", async ({ game, log }) => {
    await game.open({ names: makeNames(5), minTime: 20, maxTime: 20, maxWheels: 1 });
    await game.start();
    await game.untilSpin();
    await game.advance(2000);
    await game.stop();
    await game.start();
    await expectSingleTimer(game);
    expect(await game.totalShots(), "hvert ferdige spinn teller én gang").toBe(game.spins.filter((s) => s.end !== null).length);
    expectNoErrors(log);
  });

  test("endret innstilling midt i et spinn", async ({ game, log }) => {
    await game.open({ names: makeNames(5), minTime: 20, maxTime: 20, maxWheels: 1 });
    await game.start();
    await game.untilSpin();
    await game.advance(2000);
    await game.openSettings();
    await game.setMaxWheels(2);
    await game.closeSettings();
    await expectSingleTimer(game);
    expectNoErrors(log);
  });
});

test.describe("A4: runden er låst når spinnet starter", () => {
  test("alle navn slettes under et spinn", async ({ game, log }) => {
    const names = ["Ada", "Birk", "Celine"];
    await game.open({ names, minTime: 20, maxTime: 20, maxWheels: 1 });
    await game.start();
    await game.untilSpin();
    await game.advance(1000);
    await game.openSettings();
    for (const name of names) await game.removePerson(name);
    await game.closeSettings();
    const now = await game.advance(15_000);
    expect(now.spinning, `hjulet skal ha stoppet, status er «${now.status}»`).toBe(false);
    expect(await game.totalShots(), "runden som var i gang, teller").toBe(1);
    expect(names).toContain(Object.keys(await game.shotCounts())[0]);
    // Ingen igjen å trekke.
    await game.advance(60_000);
    expect(game.spins.length).toBe(1);
    expectNoErrors(log);
  });

  test("én person slettes under et spinn uten at hjulet starter på nytt", async ({ game, log }) => {
    await game.open({ names: makeNames(5), minTime: 20, maxTime: 20, maxWheels: 1 });
    await game.start();
    await game.untilSpin();
    await game.advance(4000);
    await game.openSettings();
    await game.removePerson("Ada");
    await game.closeSettings();
    await game.untilResult();
    const [spin] = game.spins;
    // Ett hjul går i 5,5 sekunder.
    expect((spin.end! - spin.start) / 1000, "varighet på spinnet, i sekunder").toBeLessThanOrEqual(6.5);
    expect(await game.totalShots()).toBe(1);
    // Fra neste runde er Ada borte.
    const before = (await game.shotCounts()).Ada ?? 0;
    for (let round = 0; round < 4; round++) {
      await game.untilSpin();
      await game.untilResult();
    }
    expect((await game.shotCounts()).Ada ?? 0).toBe(before);
    expectNoErrors(log);
  });

  test("stopp og start under et spinn med flere hjul gjør ikke at runden henger", async ({ game, log }) => {
    await game.open({ names: makeNames(5), minTime: 5, maxTime: 5, maxWheels: 3 });
    await game.start();
    // Hjul én er ferdig etter 5,5 s og hjul to etter 6,5 s. En ekstra timer på 5 s, startet etter ett
    // sekund, går av mellom dem.
    let now = await game.untilSpin();
    for (let round = 0; now.wheels.length < 2; round++) {
      expect(round, "fikk aldri to hjul").toBeLessThan(20);
      await game.untilResult();
      now = await game.untilSpin();
    }
    const spin = game.spins.at(-1)!;
    await game.advance(900);
    await game.stop();
    await game.start();
    await game.advance(30_000);
    expect(spin.end, "runden skal bli ferdig").not.toBeNull();
    const shots = await game.totalShots();
    await game.advance(40_000);
    expect(await game.totalShots(), "spillet skal gå videre").toBeGreaterThan(shots);
    expectNoErrors(log);
  });
});

test.describe("A5: samme person trekkes bare én gang per runde", () => {
  for (const count of [1, 2, 3, 4]) {
    test(`${count} deltakere, maks tre hjul`, async ({ game, log }) => {
      await game.open({ names: makeNames(count), minTime: 10, maxTime: 10, maxWheels: 3, seed: 300 + count });
      await game.start();
      for (let round = 0; round < 12; round++) {
        await game.untilSpin();
        const { results } = await game.untilResult();
        expect(new Set(results).size, `ingen dubletter i ${results.join(", ")}`).toBe(results.length);
        expect(game.spins.at(-1)!.wheels.length, "antall hjul").toBeLessThanOrEqual(count);
      }
      expectNoErrors(log);
    });
  }
});

test.describe("A6: fullskjerm", () => {
  test("knappen er skjult og krasjer ikke når nettleseren mangler fullskjerm", async ({ game, page, log }) => {
    await page.addInitScript(() => {
      Reflect.deleteProperty(Element.prototype, "requestFullscreen");
      Reflect.deleteProperty(Element.prototype, "webkitRequestFullscreen");
      Object.defineProperty(Document.prototype, "fullscreenEnabled", { get: () => false, configurable: true });
    });
    await game.open({ names: makeNames(3) });
    await expect(game.startButton()).toBeVisible();
    const button = game.fullscreenButton();
    if (await button.isVisible()) await game.press(button);
    expect(log.pageErrors, "feil i siden").toEqual([]);
    await expect(button).toBeHidden();
  });

  test("ikonet følger med når fullskjerm avsluttes uten knappen", async ({ game, page, log }) => {
    await game.open({ names: makeNames(3) });
    expect(await game.fullscreenShown()).toBe(false);
    await game.press(game.fullscreenButton());
    await expect.poll(() => page.evaluate(() => document.fullscreenElement !== null)).toBe(true);
    await expect.poll(() => game.fullscreenShown()).toBe(true);
    // Esc i fullskjerm håndteres av nettleservinduet, ikke siden. Siden merker bare dette: fullskjermen
    // er borte og fullscreenchange er sendt.
    await page.evaluate(() => document.exitFullscreen());
    await expect.poll(() => page.evaluate(() => document.fullscreenElement === null)).toBe(true);
    await expect.poll(() => game.fullscreenShown(), { message: "ikonet viser at fullskjerm er på", timeout: 3000 }).toBe(false);
    expectNoErrors(log);
  });

  test("ikonet endres ikke når nettleseren nekter fullskjerm", async ({ game, page, log }) => {
    await page.addInitScript(() => {
      Element.prototype.requestFullscreen = () => Promise.reject(new TypeError("Nektet av testen"));
    });
    await game.open({ names: makeNames(3) });
    await game.press(game.fullscreenButton());
    expect(await game.fullscreenShown(), "ikonet viser at fullskjerm er på").toBe(false);
    expectNoErrors(log);
  });
});

test.describe("A7: live mål", () => {
  // Ventetiden er så lang at bare mål kan gi spinn.
  const quiet = { names: makeNames(5), minTime: 1800, maxTime: 1800, maxWheels: 1, theme: "fotballvm" };
  const match = (score: [number, number]) => ({ id: 1, home: "Norge", away: "Brasil", score });

  test("mål før Start gir ikke spinn", async ({ game, football, log }) => {
    football.matches = [match([2, 1]), { id: 2, home: "Spania", away: "Japan", score: [0, 1] }];
    await game.open(quiet);
    await game.start();
    await game.advance(150_000);
    expect(football.calls).toBeGreaterThan(1);
    expect(game.spins.length, "antall spinn").toBe(0);
    expect(await game.totalShots()).toBe(0);
    expectNoErrors(log);
  });

  test("mål mens spillet er stoppet gir ikke spinn ved neste Start", async ({ game, football }) => {
    football.matches = [match([0, 0])];
    await game.open(quiet);
    await game.start();
    await game.untilPoll();
    await game.stop();
    football.matches = [match([1, 0])];
    await game.advance(70_000);
    await game.start();
    await game.advance(130_000);
    expect(game.spins.length, "antall spinn").toBe(0);
  });

  test("hvert nytt mål gir ett spinn når målscorere mangler", async ({ game, football, log }) => {
    football.matches = [match([0, 0])];
    await game.open(quiet);
    await game.start();
    await game.untilPoll();
    const scores: [number, number][] = [[1, 0], [2, 0], [2, 1], [3, 1]];
    for (const [i, score] of scores.entries()) {
      football.matches = [match(score)];
      await game.untilPoll();
      await game.advance(25_000);
      expect(await game.totalShots(), `antall spinn etter ${score.join("-")}`).toBe(i + 1);
    }
    await game.advance(130_000);
    expect(await game.totalShots(), "samme stilling gir ikke flere").toBe(scores.length);
    expectNoErrors(log);
  });

  test("hvert nytt mål gir ett spinn når API-et oppgir målscorere", async ({ game, football }) => {
    const scorers = [
      { team: "Norge", player: "Spiller En", minute: 12 },
      { team: "Norge", player: "Spiller To", minute: 30 },
    ];
    football.matches = [match([0, 0])];
    await game.open(quiet);
    await game.start();
    await game.untilPoll();
    for (let goals = 1; goals <= 2; goals++) {
      football.matches = [{ ...match([goals, 0]), scorers: scorers.slice(0, goals) }];
      await game.untilPoll();
      await game.advance(25_000);
      expect(await game.totalShots(), `antall spinn etter ${goals} mål`).toBe(goals);
    }
  });

  test("to mål mellom to hentinger gir to spinn", async ({ game, football }) => {
    football.matches = [match([0, 0])];
    await game.open(quiet);
    await game.start();
    await game.untilPoll();
    football.matches = [match([2, 0])];
    await game.untilPoll();
    await game.advance(130_000);
    expect(await game.totalShots(), "antall spinn").toBe(2);
  });

  test("mål under et spinn legges i kø", async ({ game, football, log }) => {
    football.matches = [match([0, 0])];
    // Hentingen skjer hvert minutt fra siden åpnes eller Start. Starter vi ett minutt inn, faller de sammen,
    // og hentingen etter 120 s skjer midt i spinnet som starter etter 117 s.
    await game.open({ ...quiet, minTime: 117, maxTime: 117 });
    await game.advance(60_000);
    await game.start();
    await game.untilSpin(125_000);
    football.matches = [match([2, 0])];
    const polls = (await game.sample()).polls;
    const during = await game.advanceUntil((s) => s.polls > polls, 5000);
    expect(during?.spinning, "målene må komme mens hjulet går").toBe(true);
    await game.untilResult();
    // Neste planlagte spinn er tidligst 117 s unna.
    await game.advance(75_000);
    expect(await game.totalShots(), "ett planlagt spinn og to mål").toBe(3);
    expectNoErrors(log);
  });

  test("annullert mål gir ikke spinn, og neste mål teller", async ({ game, football }) => {
    football.matches = [match([0, 0])];
    await game.open(quiet);
    await game.start();
    await game.untilPoll();
    const steps: [[number, number], number][] = [[[1, 0], 1], [[0, 0], 1], [[1, 0], 2]];
    for (const [score, expected] of steps) {
      football.matches = [match(score)];
      await game.untilPoll();
      await game.advance(25_000);
      expect(await game.totalShots(), `antall spinn etter ${score.join("-")}`).toBe(expected);
    }
  });

  test("feil fra API-et flytter ikke utgangspunktet", async ({ game, football }) => {
    football.matches = [match([0, 0])];
    await game.open(quiet);
    await game.start();
    await game.untilPoll();
    football.matches = [match([1, 0])];
    await game.untilPoll();
    await game.advance(25_000);
    football.error = "Football API 429";
    await game.untilPoll();
    football.error = null;
    await game.untilPoll();
    await game.advance(25_000);
    expect(await game.totalShots(), "antall spinn").toBe(1);
  });
});

test.describe("A8: historikken", () => {
  const options = { names: makeNames(5), minTime: 10, maxTime: 10, maxWheels: 1 };

  async function playTwo(game: Game) {
    await game.open(options);
    await game.start();
    for (let round = 0; round < 2; round++) {
      await game.untilSpin();
      await game.untilResult();
    }
    await game.stop();
    expect(await game.totalShots()).toBe(2);
    return game.shotCounts();
  }

  test("overlever at siden oppdateres", async ({ game, log }) => {
    const before = await playTwo(game);
    await game.reload();
    expect(await game.shotCounts(), "antall per person etter oppdatering").toEqual(before);
    const times = await game.storedHistoryTimes();
    expect(times).toHaveLength(2);
    const now = await game.page.evaluate(() => Date.now());
    for (const at of times) {
      expect(at).toBeGreaterThan(now - 120_000);
      expect(at).toBeLessThanOrEqual(now);
    }
    expectNoErrors(log);
  });

  test("tømmes bare etter bekreftelse", async ({ game }) => {
    const before = await playTwo(game);
    await game.pressClearHistory();
    expect(await game.shotCounts(), "ett trykk skal ikke tømme").toEqual(before);
    await game.answerClearHistory(false);
    expect(await game.shotCounts(), "Avbryt skal ikke tømme").toEqual(before);
    await game.pressClearHistory();
    await game.answerClearHistory(true);
    expect(await game.totalShots()).toBe(0);
  });
});

test.describe("A9: ødelagte lagrede data", () => {
  const broken: [string, Record<string, string>][] = [
    ["navn er ikke JSON", { "shotterud-names": '["Ada", "Bi' }],
    ["navn er null", { "shotterud-names": "null" }],
    ["navn er et objekt", { "shotterud-names": '{"navn":"Ada"}' }],
    ["navnelisten har andre typer", { "shotterud-names": '["Ada", null, {"a":1}, 7, "Birk"]' }],
    ["tema og lag finnes ikke", { "shotterud-theme": "finnesikke", "shotterud-team": "{" }],
    [
      "nye nøkler er ikke JSON",
      { "shotterud-names": '["Ada","Birk"]', "shotterud-players": "{", "shotterud-settings": "[", "shotterud-history": "x" },
    ],
  ];

  for (const [title, storage] of broken) {
    test(title, async ({ game, log }) => {
      await game.open({ storage });
      expect(log.pageErrors, "feil i siden").toEqual([]);
      await expect(game.startButton()).toBeVisible();
      await game.openSettings();
      await game.closeSettings();
      expectNoErrors(log);
    });
  }

  for (const value of ["abc", "-50", "1e999"]) {
    test(`tidene er «${value}»`, async ({ game, log }) => {
      const storage = { "shotterud-minTime": value, "shotterud-maxTime": value };
      await game.open({ names: makeNames(5), maxWheels: 1, storage });
      await game.start();
      // Standard er 180 til 600 sekunder.
      await game.advance(175_000);
      expect(game.spins.length, "antall spinn før tre minutter").toBe(0);
      await game.untilSpin(430_000);
      expectNoErrors(log);
    });
  }

  for (const value of ["abc", "0", "-2", "99"]) {
    test(`antall hjul er «${value}»`, async ({ game, log }) => {
      await game.open({ names: makeNames(5), minTime: 10, maxTime: 10, storage: { "shotterud-maxWheels": value }, seed: 7 });
      await game.start();
      for (let round = 0; round < 4; round++) {
        const { wheels } = await game.untilSpin();
        expect(wheels.length, "antall hjul").toBeLessThanOrEqual(3);
        const { results } = await game.untilResult();
        expect(results.length, "antall vinnere").toBeGreaterThanOrEqual(1);
      }
      expectNoErrors(log);
    });
  }
});
