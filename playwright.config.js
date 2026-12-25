import { defineConfig, devices } from "@playwright/test";

const DEMO = "http://localhost:3100";
const OUTAGE = "http://localhost:3101";
// Blank values beat .env.local, so tests can never touch the real database.
const noDatabase = { SUPABASE_URL: "", SUPABASE_SECRET_KEY: "" };

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: "list",
  use: { ...devices["Desktop Chrome"], trace: "retain-on-failure" },
  projects: [
    { name: "demo", testIgnore: "outage.spec.js", use: { baseURL: DEMO } },
    { name: "outage", testMatch: ["outage.spec.js", "demo.spec.js"], use: { baseURL: OUTAGE } },
  ],
  // Both servers use the build from `npm run test:e2e`.
  webServer: [
    { command: "npm run start -- -p 3100", url: DEMO, env: noDatabase },
    {
      command: "npm run start -- -p 3101",
      url: OUTAGE,
      env: { SUPABASE_URL: "https://unreachable.invalid", SUPABASE_SECRET_KEY: "not-a-real-key" },
    },
  ],
});
