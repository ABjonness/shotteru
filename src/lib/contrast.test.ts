import { contrast, fromLch, nudge, toLch } from "./contrast";

describe("contrast", () => {
  it("følger WCAG", () => {
    expect(contrast("#000", "#ffffff")).toBeCloseTo(21, 5);
    expect(contrast("#767676", "#fff")).toBeCloseTo(4.54, 2);
    expect(contrast("#fff", "#767676")).toBe(contrast("#767676", "#fff"));
    expect(contrast("#BA0C2F", "#ba0c2f")).toBe(1);
  });

  it("avviser ugyldige farger", () => {
    expect(() => contrast("rgba(0,0,0,1)", "#fff")).toThrow();
  });

  it("gir samme farge tilbake fra OKLCH", () => {
    for (const hex of ["#ba0c2f", "#00205b", "#fef3c7", "#ffffff", "#000000", "#22c55e"]) {
      expect(fromLch(toLch(hex))).toBe(hex);
    }
  });

  it("endrer bare så mye som trengs", () => {
    expect(nudge("#ffffff", ["#000000"], 4.5)).toBe("#ffffff");
    const red = nudge("#ba0c2f", ["#00205b"], 3);
    expect(contrast(red, "#00205b")).toBeGreaterThanOrEqual(3);
    expect(contrast(red, "#00205b")).toBeLessThan(3.3);
  });
});
