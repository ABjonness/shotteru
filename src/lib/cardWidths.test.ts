import { cardWidths } from "./cardWidths";
import { shortTeam } from "./football";

const need = (full: number) => ({ min: full * 0.75, full });
const total = (widths: number[], gap = 10) => widths.reduce((a, b) => a + b, 0) + (widths.length - 1) * gap;

it("gir like brede kort når alt får plass", () => {
  expect(cardWidths([100, 100, 100, 100, 100].map(need), 1040, 10)).toEqual([200, 200, 200, 200, 200]);
});

it("lar lange navn låne plass, men aldri så mye at andre kuttes", () => {
  const needs = [400, 150, 150, 200, 200].map(need);
  const widths = cardWidths(needs, 1000, 10);
  expect(widths).toHaveLength(5);
  expect(total(widths)).toBeLessThanOrEqual(1000.01);
  widths.forEach((w, i) => expect(w).toBeGreaterThanOrEqual(needs[i].min));
});

it("viser færre kamper når navnene ikke får plass med lesbar skrift", () => {
  const needs = [400, 400, 400, 400, 400].map(need);
  const widths = cardWidths(needs, 1000, 10);
  expect(widths).toHaveLength(3);
  widths.forEach((w) => expect(w).toBeGreaterThanOrEqual(300));
  expect(cardWidths([need(5000)], 1000, 10)).toEqual([1000]);
  expect(cardWidths([], 1000, 10)).toEqual([]);
});

it("strekker ikke én kamp over hele bredden", () => {
  expect(cardWidths([need(100)], 1040, 10)).toEqual([200]);
  expect(cardWidths([need(300)], 1040, 10)).toEqual([300]);
});

it("korter ned klubbnavn", () => {
  expect(["Arsenal FC", "AFC Bournemouth", "FC Barcelona", "Real Madrid CF", "Norge", "FC"].map(shortTeam)).toEqual([
    "Arsenal", "Bournemouth", "Barcelona", "Real Madrid", "Norge", "FC",
  ]);
});
