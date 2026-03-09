

const { chromium, firefox, webkit } = require("playwright");
const config                         = require("../config/environments");
const logger                         = require("./logger");

const browserEngines = { chromium, firefox, webkit };

const BrowserManager = {

  async launch() {
    const engineName = config.browser || "chromium";
    const engine     = browserEngines[engineName];

    if (!engine) {
      throw new Error(`Unsupported browser: "${engineName}". Valid: chromium, firefox, webkit`);
    }

    logger.info(`Launching ${engineName} (headless=${config.headless})`);

    const browser = await engine.launch({
      headless:    config.headless,
      slowMo:      0,
      args:        [
        "--no-sandbox",
        "--disable-setuid-sandbox",
        "--disable-dev-shm-usage",  // Required for Docker/CI environments
      ],
    });

    logger.info(`Browser launched: ${browser.browserType().name()} v${browser.version()}`);
    return browser;
  },

  
  async newContext(browser, overrides = {}) {
    const context = await browser.newContext({
      baseURL:       config.baseURL,
      viewport:      { width: 1280, height: 800 },
      locale:        "en-US",
      timezoneId:    "America/New_York",
      acceptDownloads: true,
      ignoreHTTPSErrors: false,
      ...overrides,
    });

    return context;
  },

  
  async close(browser) {
    if (browser && browser.isConnected()) {
      await browser.close();
      logger.info("Browser closed");
    }
  },
};

module.exports = BrowserManager;
