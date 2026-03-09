

const { Before, After, BeforeAll, AfterAll, Status } = require("@cucumber/cucumber");
const { chromium, firefox, webkit }                   = require("playwright");
const config                                           = require("../config/environments");
const logger                                           = require("../utilities/logger");
const BrowserManager                                   = require("../utilities/browserManager");

// Global Browser Instance (shared across parallel workers) ───

let browserInstance;

BeforeAll(async function () {
  logger.info("=".repeat(60));
  logger.info(" eBay QA Automation Framework — Test Run Starting");
  logger.info(`  Environment : ${config.env}`);
  logger.info(`  Base URL    : ${config.baseURL}`);
  logger.info(`  Browser     : ${config.browser}`);
  logger.info(`  Headless    : ${config.headless}`);
  logger.info("=".repeat(60));

  browserInstance = await BrowserManager.launch();
});

AfterAll(async function () {
  await BrowserManager.close(browserInstance);
  logger.info("=".repeat(60));
  logger.info(" Test Run Complete — Browser closed");
  logger.info("=".repeat(60));
});

// Scenario-Level Setup 

Before(async function (scenario) {
  this.scenarioName = scenario.pickle.name;
  this.tags         = scenario.pickle.tags.map((t) => t.name);
  this.startTime    = Date.now();

  logger.info(`\n${"─".repeat(60)}`);
  logger.info(` SCENARIO START: ${this.scenarioName}`);
  logger.info(` Tags: ${this.tags.join(", ")}`);

  // Create an isolated browser context per scenario (clean cookies/storage)
  this.context = await BrowserManager.newContext(browserInstance, {
    baseURL: config.baseURL,
  });

  this.page = await this.context.newPage();

  // Mobile viewport override for @mobile tagged scenarios
  if (this.tags.includes("@mobile")) {
    await this.page.setViewportSize({ width: 375, height: 812 });
    logger.info("Mobile viewport applied: 375×812");
  }

  // Attach page-level error listener for console errors
  this.page.on("console", (msg) => {
    if (msg.type() === "error") {
      logger.warn(`[Browser Console ERROR] ${msg.text()}`);
    }
  });

  // Attach uncaught exception listener
  this.page.on("pageerror", (err) => {
    logger.error(`[Page Uncaught Exception] ${err.message}`);
  });
});

// Scenario-Level Teardown

After(async function (scenario) {
  const duration = ((Date.now() - this.startTime) / 1000).toFixed(2);
  const status   = scenario.result?.status;

  if (status === Status.FAILED) {
    logger.error(` SCENARIO FAILED: ${this.scenarioName} (${duration}s)`);

    // Capture full-page screenshot on failure
    if (this.page && config.enableScreenshots) {
      try {
        const screenshotPath = `screenshots/failed/${this.scenarioName.replace(/[^a-zA-Z0-9]/g, "_")}-${Date.now()}.png`;
        const screenshotBuffer = await this.page.screenshot({ fullPage: true });

        // Attach to Allure / Cucumber report
        this.attach(screenshotBuffer, "image/png");
        logger.error(` Screenshot captured: ${screenshotPath}`);
      } catch (screenshotError) {
        logger.error(` Failed to capture screenshot: ${screenshotError.message}`);
      }
    }

    // Attach page HTML on failure for debugging
    if (this.page) {
      try {
        const html = await this.page.content();
        this.attach(html, "text/html");
      } catch { /* ignore */ }
    }

    // Capture Playwright trace if enabled
    if (config.enableTrace && this.context) {
      try {
        await this.context.tracing.stop({
          path: `reports/traces/${this.scenarioName.replace(/[^a-zA-Z0-9]/g, "_")}-${Date.now()}.zip`,
        });
      } catch { /* ignore if tracing not started */ }
    }

  } else {
    logger.info(` SCENARIO PASSED: ${this.scenarioName} (${duration}s)`);
  }

  // Always close context — ensures clean state for next scenario
  if (this.context) {
    await this.context.close();
  }

  logger.info(`${"─".repeat(60)}\n`);
});

// @trace tag — start tracing for specific scenarios 

Before({ tags: "@trace" }, async function () {
  if (this.context) {
    await this.context.tracing.start({
      screenshots: true,
      snapshots:   true,
      sources:     true,
    });
    logger.info("Playwright tracing started for this scenario");
  }
});
