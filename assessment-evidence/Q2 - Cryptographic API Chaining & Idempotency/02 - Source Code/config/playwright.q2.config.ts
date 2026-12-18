import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "../tests/q2",
  outputDir: "../artifacts/runs/q2/test-results",
  fullyParallel: false,
  forbidOnly: true,
  retries: 0,
  workers: 1,
  reporter: [
    ["list"],
    [
      "html",
      {
        outputFolder: "../artifacts/runs/q2/playwright-report",
        open: "never",
      },
    ],
    ["json", { outputFile: "../artifacts/runs/q2/results.json" }],
  ],
  use: {
    baseURL: "http://127.0.0.1:3002",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
  },
  webServer: {
    cwd: "..",
    command:
      "npx --yes -p node@24.24.0 node node_modules/tsx/dist/cli.mjs src/q2/mock-server/server.ts",
    url: "http://127.0.0.1:3002/",
    reuseExistingServer: false,
    timeout: 120_000,
    env: {
      NODE_ENV: "test",
      Q2_PORT: "3002",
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
