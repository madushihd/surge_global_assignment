

const { defineConfig, devices } = require("@playwright/test");
require("dotenv").config({ path: `config/.env.${process.env.ENV || "staging"}` });

module.exports = defineConfig({
  // Global timeout for each test action (ms)
  timeout: 30_000,

  // How long to wait for expect() assertions
  expect: { timeout: 10_000 },

  // Retry failing tests once (overridden per profile in cucumber.js)
  retries: process.env.CI ? 2 : 0,

  // Parallel workers (Cucumber handles parallelism; keep at 1 here)
  workers: 1,

  use: {
    // Base URL resolved from env config
    baseURL: process.env.BASE_URL || "https://www.ebay.com",

    // Browser selection — override via BROWSER env var
    browserName: process.env.BROWSER || "chromium",

    // Headed / headless — override via HEADLESS=false
    headless: process.env.HEADLESS !== "false",

    // Viewport — standard desktop
    viewport: { width: 1280, height: 800 },

    // Screenshot on failure only
    screenshot: "only-on-failure",

    // Video recording — retain only on failure
    video: "retain-on-failure",

    // Trace — collect on retry (useful for CI debugging)
    trace: "on-first-retry",

    // Navigation timeout
    navigationTimeout: 30_000,

    // Accept downloads
    acceptDownloads: true,

    // Locale and timezone for consistent test data
    locale: "en-US",
    timezoneId: "America/New_York",

    // Extra HTTP headers for all requests
    extraHTTPHeaders: {
      "Accept-Language": "en-US,en;q=0.9",
    },
  },

  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "firefox",
      use: { ...devices["Desktop Firefox"] },
    },
    {
      name: "webkit",
      use: { ...devices["Desktop Safari"] },
    },
    {
      name: "mobile-chrome",
      use: { ...devices["Pixel 7"] },
    },
    {
      name: "mobile-safari",
      use: { ...devices["iPhone 14"] },
    },
    {
      name: "tablet",
      use: { ...devices["iPad Air"] },
    },
  ],
});
