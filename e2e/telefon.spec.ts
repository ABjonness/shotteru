// Spillsiden med mobilemulering. Da følger innerWidth innholdet, slik den gjør på en telefon (E3).
import { expect, makeNames, test } from "./hjelp";

test.use({ isMobile: true, hasTouch: true, viewport: { width: 390, height: 844 } });

for (const width of [320, 360, 390, 430]) {
  for (const theme of ["17mai", "fotballvm"]) {
    test(`E3: alle knappene er innenfor skjermen på ${width} px, ${theme}`, async ({ game, page }) => {
      await page.setViewportSize({ width, height: 780 });
      await game.open({ names: makeNames(8), theme });
      for (const button of await page.locator(".s-knapper button").all()) {
        const box = (await button.boundingBox())!;
        expect(box.x).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width).toBeLessThanOrEqual(width);
        expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
      }
      expect(await page.evaluate(() => innerWidth)).toBe(width);
      await page.getByRole("button", { name: "Innstillinger", exact: true }).tap();
      await expect(page.getByRole("dialog", { name: "Innstillinger" })).toBeVisible();
    });
  }
}

test("temanavnene deles ikke midt i et ord når temaet er valgt", async ({ game, page }) => {
  await game.open({ names: makeNames(3), theme: "nyttarsaften" });
  await page.getByRole("button", { name: "Innstillinger", exact: true }).tap();
  const name = page.getByRole("dialog").getByText("Nyttårsaften", { exact: true });
  const lines = await name.evaluate((el) => {
    const range = document.createRange();
    range.selectNodeContents(el);
    return range.getClientRects().length;
  });
  expect(lines).toBe(1);
});
