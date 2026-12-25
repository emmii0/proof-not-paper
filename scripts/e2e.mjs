// Builds without database settings (the home page is prerendered, so they matter at build time), then runs Playwright.
import { spawnSync } from "node:child_process";

const env = { ...process.env, SUPABASE_URL: "", SUPABASE_SECRET_KEY: "" };
const run = (args) => {
  const { status } = spawnSync(process.execPath, args, { stdio: "inherit", env });
  if (status !== 0) process.exit(status ?? 1);
};
run(["node_modules/next/dist/bin/next", "build"]);
run(["node_modules/@playwright/test/cli.js", "test", ...process.argv.slice(2)]);
