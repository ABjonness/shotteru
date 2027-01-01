import { defineConfig } from "@playwright/test";
import { existsSync } from "node:fs";

// Bruk en ferdig installert Chromium når den finnes, ellers den Playwright har lastet ned.
const systemChromium = "/opt/pw-browsers/chromium";
const executablePath = existsSync(systemChromium) ? systemChromium : undefined;
const port = Number(process.env.E2E_PORT || 4173);

export default defineConfig({
  testDir: "./e2e",
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  // Ingen nye forsøk: en ustabil test skal synes.
  retries: 0,
  workers: process.env.CI ? 2 : 3,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : [["list"]],
  use: {
    baseURL: `http://localhost:${port}`,
    viewport: { width: 1920, height: 1080 },
    locale: "nb-NO",
    timezoneId: "Europe/Oslo",
    launchOptions: { executablePath },
    trace: "off",
  },
  // Testene kjører mot produksjonsbygget. `npm run verify` bygger først.
  webServer: {
    command: `npx vite preview --host localhost --port ${port} --strictPort`,
    url: `http://localhost:${port}`,
    reuseExistingServer: false,
  },
});
