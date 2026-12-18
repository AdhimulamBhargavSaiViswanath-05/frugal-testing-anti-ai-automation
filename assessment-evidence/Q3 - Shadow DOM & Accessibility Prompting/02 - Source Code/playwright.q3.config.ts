import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "../tests/q3",
  outputDir: "../artifacts/runs/q3/test-results",
  fullyParallel: false,
  forbidOnly: true,
  retries: 0,
  workers: 1,
  reporter: [
    ["list"],
    [
      "html",
      {
        outputFolder: "../artifacts/runs/q3/playwright-report",
        open: "never",
      },
    ],
    ["json", { outputFile: "../artifacts/runs/q3/results.json" }],
  ],
  use: {
    baseURL: "http://127.0.0.1:3003",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
  },
  webServer: {
    cwd: "..",
    command:
      "npx --yes -p node@24.24.0 node node_modules/tsx/dist/cli.mjs src/q3/fixture-server/server.ts",
    url: "http://127.0.0.1:3003/",
    reuseExistingServer: false,
    timeout: 120_000,
    env: {
      NODE_ENV: "test",
      Q3_PORT: "3003",
    },
  },
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
      },
    },
  ],
});
