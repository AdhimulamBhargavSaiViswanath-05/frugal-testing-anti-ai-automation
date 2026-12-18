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
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
      },
    },
  ],
});
