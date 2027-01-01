import { fitCacheSize, fitFont } from "./fitText";

const px = (font: string) => parseFloat(/([\d.]+)px/.exec(font)![1]);
const measure = (text: string, font: string) => text.length * px(font) * 0.6;
const base = { base: 56, min: 24, measure };

describe("fitFont", () => {
  it("bruker full størrelse når det er plass", () => {
    expect(fitFont({ ...base, text: "Ola", maxWidth: 400 })).toEqual({ size: 56, truncated: false });
  });

  it("krymper til største størrelse som passer", () => {
    const text = "N".repeat(20);
    const { size, truncated } = fitFont({ ...base, text, maxWidth: 400 });
    expect(truncated).toBe(false);
    expect(measure(text, `${size}px`)).toBeLessThanOrEqual(400);
    expect(measure(text, `${size + 1}px`)).toBeGreaterThan(400);
  });

  it("går videre ned når bredden ikke er proporsjonal", () => {
    const rough = (t: string, f: string) => measure(t, f) + 30;
    const { size } = fitFont({ ...base, text: "N".repeat(20), maxWidth: 400, measure: rough });
    expect(rough("N".repeat(20), `${size}px`)).toBeLessThanOrEqual(400);
  });

  it("kutter først når minste størrelse ikke holder", () => {
    expect(fitFont({ ...base, text: "N".repeat(60), maxWidth: 400 })).toEqual({ size: 24, truncated: true });
    expect(fitFont({ ...base, text: "Ola", maxWidth: 0 })).toEqual({ size: 24, truncated: true });
    expect(fitFont({ ...base, text: "", maxWidth: 0 })).toEqual({ size: 56, truncated: false });
  });

  it("sender vekt og skrifttype til målingen", () => {
    const spy = vi.fn(() => 1);
    fitFont({ text: "Ola", maxWidth: 10, base: 20, min: 10, weight: 800, family: "Inter", measure: spy });
    expect(spy).toHaveBeenCalledWith("Ola", "800 20px Inter");
  });

  it("virker uten canvas og har begrenset cache", () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    for (let i = 0; i < 700; i++) fitFont({ text: `Navn ${i}`, maxWidth: 500, base: 40, min: 20 });
    expect(fitCacheSize()).toBe(500);
  });
});
