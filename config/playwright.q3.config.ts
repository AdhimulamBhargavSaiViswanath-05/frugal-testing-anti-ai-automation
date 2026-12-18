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
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
      },
    },
  ],
});
