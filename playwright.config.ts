import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests",
  testMatch: "**/*.spec.ts",
  timeout: 110000,
  expect: { timeout: 9000 },
  workers: 1,
  use: {
    baseURL: "http://127.0.0.1:5173",
    channel: process.env.PW_BROWSER || "chrome",
  },
  webServer: {
    command: "npm run dev -- --strictPort",
    url: "http://127.0.0.1:5173/api/config",
    reuseExistingServer: true,
    timeout: 60000,
  },
});
