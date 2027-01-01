import { autoTheme, autoThemeId, msToNextDay } from "./autoTheme";

const at = (text: string) => autoThemeId(new Date(`${text}:00`));

it.each([
  ["2027-01-01T20:00", "nyttarsaften"],
  ["2027-01-02T20:00", "vinter"],
  ["2027-02-28T20:00", "vinter"],
  ["2027-03-01T20:00", "var"],
  // Første påskedag er 28. mars 2027 og 16. april 2028.
  ["2027-03-19T20:00", "var"],
  ["2027-03-20T20:00", "afterski"],
  ["2027-03-29T20:00", "afterski"],
  ["2027-03-30T20:00", "var"],
  ["2028-04-07T20:00", "var"],
  ["2028-04-08T20:00", "afterski"],
  ["2028-04-17T20:00", "afterski"],
  ["2027-05-16T20:00", "var"],
  ["2027-05-17T20:00", "17mai"],
  ["2027-05-18T20:00", "var"],
  ["2027-06-01T20:00", "sommer"],
  ["2027-08-31T20:00", "sommer"],
  ["2027-09-01T20:00", "host"],
  ["2027-09-17T20:00", "host"],
  ["2027-09-18T20:00", "oktoberfest"],
  ["2027-10-03T20:00", "oktoberfest"],
  ["2027-10-04T20:00", "host"],
  // 2023 varte til 3. oktober, og 2028 starter 16. september.
  ["2023-10-03T20:00", "oktoberfest"],
  ["2028-09-16T20:00", "oktoberfest"],
  ["2027-10-23T20:00", "host"],
  ["2027-10-24T20:00", "halloween"],
  ["2027-11-01T20:00", "halloween"],
  ["2027-11-02T20:00", "host"],
  ["2027-12-01T20:00", "jul"],
  ["2027-12-30T20:00", "jul"],
  ["2027-12-31T20:00", "nyttarsaften"],
])("%s gir %s", (time, id) => expect(at(time)).toBe(id));

it("bytter klokken 6, slik at festen beholder temaet over midnatt", () => {
  expect(at("2027-05-17T05:59")).toBe("var");
  expect(at("2027-05-17T06:00")).toBe("17mai");
  expect(at("2027-05-18T02:00")).toBe("17mai");
  expect(at("2028-01-01T02:00")).toBe("nyttarsaften");
  expect(msToNextDay(new Date("2027-05-17T05:59:00"))).toBe(60_000);
  expect(msToNextDay(new Date("2027-05-17T06:00:00"))).toBe(24 * 3_600_000);
});

it("finner et tema alle dager i ti år", () => {
  for (let i = 0; i < 3653; i++) expect(autoTheme(new Date(2027, 0, 1 + i, 20))).toBeDefined();
});
