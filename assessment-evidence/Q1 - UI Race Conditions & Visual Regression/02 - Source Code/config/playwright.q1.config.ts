import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "../tests/q1",
  outputDir: "../artifacts/runs/q1/test-results",
  snapshotPathTemplate: "{testDir}/baselines/{arg}-{projectName}.png",
  fullyParallel: false,
  forbidOnly: true,
  retries: 0,
  workers: 1,
  reporter: [
    ["list"],
    [
      "html",
      {
        outputFolder: "../artifacts/runs/q1/playwright-report",
        open: "never",
      },
    ],
    ["json", { outputFile: "../artifacts/runs/q1/results.json" }],
  ],
  use: {
    baseURL: "http://127.0.0.1:3001",
    trace: "on",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
  },
  webServer: {
    cwd: "..",
    command:
      "npx --yes -p node@24.24.0 node node_modules/tsx/dist/cli.mjs src/q1/mock-server/server.ts",
    url: "http://127.0.0.1:3001/",
    reuseExistingServer: false,
    timeout: 120_000,
    env: {
      NODE_ENV: "test",
      Q1_PORT: "3001",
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
