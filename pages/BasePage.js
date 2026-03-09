

const { expect }  = require("@playwright/test");
const logger       = require("../utilities/logger");
const { timeout }  = require("../config/environments");

class BasePage {
 
  constructor(page) {
    this.page    = page;
    this.timeout = timeout;
  }

  // Navigation

  async navigate(url) {
    logger.info(`Navigating to: ${url}`);
    await this.page.goto(url, {
      waitUntil: "domcontentloaded",
      timeout:   this.timeout,
    });
  }

  async getCurrentURL() {
    return this.page.url();
  }

  async getTitle() {
    return this.page.title();
  }

  // Smart Wait Helpers

  async waitForVisible(locator, customTimeout = this.timeout) {
    const el = typeof locator === "string" ? this.page.locator(locator) : locator;
    await el.waitFor({ state: "visible", timeout: customTimeout });
    return el;
  }

  async waitForAttached(locator, customTimeout = this.timeout) {
    const el = typeof locator === "string" ? this.page.locator(locator) : locator;
    await el.waitFor({ state: "attached", timeout: customTimeout });
    return el;
  }

  async waitForNetworkIdle(customTimeout = this.timeout) {
    await this.page.waitForLoadState("networkidle", { timeout: customTimeout });
  }

  // Safe Action Wrappers 

  async safeClick(locator, description = "") {
    const el = typeof locator === "string" ? this.page.locator(locator) : locator;
    logger.info(`Clicking: ${description || locator}`);
    await el.scrollIntoViewIfNeeded();
    await el.waitFor({ state: "visible", timeout: this.timeout });
    await el.click();
  }

  async safeFill(locator, value, description = "") {
    const el = typeof locator === "string" ? this.page.locator(locator) : locator;
    logger.info(`Filling "${description || locator}" with: ${value}`);
    await el.waitFor({ state: "visible", timeout: this.timeout });
    await el.clear();
    await el.fill(value);
  }

  async getText(locator) {
    const el = typeof locator === "string" ? this.page.locator(locator) : locator;
    await el.waitFor({ state: "visible", timeout: this.timeout });
    return (await el.innerText()).trim();
  }

  async getAttribute(locator, attribute) {
    const el = typeof locator === "string" ? this.page.locator(locator) : locator;
    await el.waitFor({ state: "attached", timeout: this.timeout });
    return el.getAttribute(attribute);
  }

  async isVisible(locator) {
    try {
      const el = typeof locator === "string" ? this.page.locator(locator) : locator;
      return await el.isVisible();
    } catch {
      return false;
    }
  }

  async countElements(locator) {
    const el = typeof locator === "string" ? this.page.locator(locator) : locator;
    return el.count();
  }

  async hoverOver(locator, description = "") {
    const el = typeof locator === "string" ? this.page.locator(locator) : locator;
    logger.info(`Hovering over: ${description || locator}`);
    await el.scrollIntoViewIfNeeded();
    await el.hover();
  }

  // Assertions

  async assertVisible(locator, message = "") {
    const el = typeof locator === "string" ? this.page.locator(locator) : locator;
    await expect(el, message).toBeVisible({ timeout: this.timeout });
  }

  async assertHidden(locator, message = "") {
    const el = typeof locator === "string" ? this.page.locator(locator) : locator;
    await expect(el, message).toBeHidden({ timeout: this.timeout });
  }

  async assertText(locator, expectedText, message = "") {
    const el = typeof locator === "string" ? this.page.locator(locator) : locator;
    await expect(el, message).toHaveText(expectedText, { timeout: this.timeout });
  }

  async assertContainsText(locator, expectedText, message = "") {
    const el = typeof locator === "string" ? this.page.locator(locator) : locator;
    await expect(el, message).toContainText(expectedText, { timeout: this.timeout });
  }

  async assertURL(expectedURL) {
    await expect(this.page).toHaveURL(expectedURL, { timeout: this.timeout });
  }

  // Screenshots 

  async captureScreenshot(name) {
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    const path      = `screenshots/passed/${name}-${timestamp}.png`;
    await this.page.screenshot({ path, fullPage: true });
    logger.info(`Screenshot saved: ${path}`);
    return path;
  }

  async captureFailureScreenshot(name) {
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    const path      = `screenshots/failed/${name}-${timestamp}.png`;
    await this.page.screenshot({ path, fullPage: true });
    logger.error(`Failure screenshot saved: ${path}`);
    return path;
  }

  // Scroll

  async scrollToElement(locator) {
    const el = typeof locator === "string" ? this.page.locator(locator) : locator;
    await el.scrollIntoViewIfNeeded();
  }

  async scrollToBottom() {
    await this.page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  }
}

module.exports = BasePage;
