

const logger = require("../utilities/logger");

const WaitHelper = {

  async waitForRequest(page, urlPattern, timeout = 10_000) {
    logger.info(`Waiting for network request: ${urlPattern}`);
    return page.waitForRequest(urlPattern, { timeout });
  },


  async waitForResponse(page, urlPattern, timeout = 10_000) {
    logger.info(`Waiting for network response: ${urlPattern}`);
    return page.waitForResponse(urlPattern, { timeout });
  },

  async waitForAnimations(page) {
    await page.evaluate(() =>
      new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    );
  },

  
  async waitForTextChange(locator, initialText, timeout = 10_000) {
    logger.info(`Waiting for text to change from: "${initialText}"`);
    await locator.waitFor({ state: "visible" });
    const startTime = Date.now();

    while (Date.now() - startTime < timeout) {
      const currentText = await locator.innerText().catch(() => initialText);
      if (currentText.trim() !== initialText.trim()) {
        logger.info(`Text changed to: "${currentText.trim()}"`);
        return currentText.trim();
      }
      await new Promise((r) => setTimeout(r, 200));
    }
    throw new Error(`Text did not change from "${initialText}" within ${timeout}ms`);
  },

 
  async retry(fn, maxRetries = 3, delayMs = 1000) {
    let lastError;
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await fn();
      } catch (err) {
        lastError = err;
        logger.warn(`Attempt ${attempt}/${maxRetries} failed: ${err.message}`);
        if (attempt < maxRetries) {
          await new Promise((r) => setTimeout(r, delayMs));
        }
      }
    }
    throw lastError;
  },
};

module.exports = WaitHelper;
