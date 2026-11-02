import { defineConfig, devices } from "@playwright/test"

export default defineConfig({
  testDir: "./tests",
  testIgnore: "platform-motion.spec.ts",
  outputDir: "test-results/core",
  fullyParallel: true,
  // Keep animation timing representative on one local test workstation.
  workers: 3,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: "list",
  use: { baseURL: "http://127.0.0.1:5176", trace: "retain-on-failure" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "npm run dev -- --port 5176 --strictPort",
    url: "http://127.0.0.1:5176",
    reuseExistingServer: !process.env.CI,
  },
})
