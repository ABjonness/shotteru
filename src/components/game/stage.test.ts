import { listLayout, stageFor } from "./stage";

it("skalerer med skjermen og bytter til én kolonne på smale og stående skjermer", () => {
  expect(stageFor(1920, 1080)).toMatchObject({ wide: true, u: 19.2 });
  expect(stageFor(3840, 2160).u).toBe(38.4);
  expect(stageFor(390, 844)).toMatchObject({ wide: false, u: 10 });
  expect(stageFor(1080, 1920).wide).toBe(false);
  for (const [w, h] of [[1280, 720], [1366, 768], [2560, 1080]]) {
    expect(stageFor(w, h).wheelWidth / w).toBeGreaterThanOrEqual(0.65);
  }
});

it("holder topplisten og minst tre trekninger innenfor høyden", () => {
  for (const height of [20, 25, 41.5, 50]) {
    for (let people = 0; people <= 60; people++) {
      const l = listLayout(height, people);
      const rows = Math.ceil((l.shown + (l.shown < people ? 1 : 0)) / l.columns);
      expect((rows + l.latest) * l.row).toBeLessThanOrEqual(height + 0.001);
      expect(l.latest).toBeGreaterThanOrEqual(3);
      expect(l.row).toBeGreaterThanOrEqual(1.78 - 0.001);
    }
  }
  expect(listLayout(41.5, 20)).toMatchObject({ columns: 1, shown: 20 });
});
