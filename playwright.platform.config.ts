import { defineConfig } from "@playwright/test"

// Exercise the exact production preview delivered to the user, not Vite's dev server.
export default defineConfig({
  testDir: "./tests",
  testMatch: "platform-motion.spec.ts",
  timeout: 35_000,
  expect: { timeout: 7000 },
  fullyParallel: true,
  // Avoid competing video decoders and capture overhead on the same workstation.
  workers: 1,
  retries: 0,
  reporter: "list",
  outputDir: "test-results/platform",
  use: {
    baseURL: process.env.SMARTT_PREVIEW_URL || "http://127.0.0.1:5177",
    reducedMotion: "no-preference",
    trace: "retain-on-failure",
  },
  webServer: process.env.SMARTT_PREVIEW_URL
    ? undefined
    : {
        command: "npm run preview -- --port 5177 --strictPort",
        url: "http://127.0.0.1:5177",
        reuseExistingServer: !process.env.CI,
      },
  projects: [
    {
      name: "chromium-pc",
      use: { browserName: "chromium", viewport: { width: 1440, height: 900 } },
    },
    { name: "firefox-pc", use: { browserName: "firefox", viewport: { width: 1440, height: 900 } } },
    { name: "webkit-pc", use: { browserName: "webkit", viewport: { width: 1440, height: 900 } } },
    {
      name: "chromium-phone",
      use: {
        browserName: "chromium",
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
        deviceScaleFactor: 2,
      },
    },
    {
      name: "webkit-phone",
      use: {
        browserName: "webkit",
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
        deviceScaleFactor: 2,
      },
    },
    {
      name: "webkit-ipad-portrait",
      use: {
        browserName: "webkit",
        viewport: { width: 768, height: 1024 },
        isMobile: true,
        hasTouch: true,
        deviceScaleFactor: 2,
      },
    },
    {
      name: "webkit-ipad-landscape",
      use: {
        browserName: "webkit",
        viewport: { width: 1024, height: 768 },
        isMobile: true,
        hasTouch: true,
        deviceScaleFactor: 2,
      },
    },
    {
      name: "chromium-small-phone",
      use: {
        browserName: "chromium",
        viewport: { width: 320, height: 740 },
        isMobile: true,
        hasTouch: true,
        deviceScaleFactor: 2,
      },
    },
    {
      name: "chromium-tablet",
      use: {
        browserName: "chromium",
        viewport: { width: 800, height: 1280 },
        isMobile: true,
        hasTouch: true,
        deviceScaleFactor: 2,
      },
    },
  ],
})
