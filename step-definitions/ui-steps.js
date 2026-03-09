

const { When, Then }   = require("@cucumber/cucumber");
const { expect }        = require("@playwright/test");
const ProductDetailPage = require("../pages/ProductDetailPage");
const JsonReader         = require("../utilities/jsonReader");
const logger             = require("../utilities/logger");

// TC-U01 — Each card displays required attributes
Then("each related product card should display:", async function (dataTable) {
  this.productPage = this.productPage || new ProductDetailPage(this.page);
  const required   = dataTable.hashes().map((row) => row.attribute);
  const products   = await this.productPage.getAllRelatedProducts();

  expect(products.length, "At least one related product should be present").toBeGreaterThan(0);

  for (const product of products) {
    if (required.includes("image")) {
      expect(product.hasImage, `Card "${product.title}" should have an image`).toBe(true);
    }
    if (required.includes("title")) {
      expect(product.title.length, `Card at index ${product.index} should have a title`).toBeGreaterThan(0);
    }
    if (required.includes("price")) {
      expect(product.price, `Card "${product.title}" should have a price > 0`).toBeGreaterThan(0);
    }
  }
  logger.info(`TC-U01 PASS: All ${products.length} cards have required attributes`);
});

// TC-U02 — Long titles truncated
Then("product titles longer than {int} characters should be truncated with {string}", async function (maxLength, indicator) {
  this.productPage = this.productPage || new ProductDetailPage(this.page);
  const products   = await this.productPage.getAllRelatedProducts();

  for (const product of products) {
    if (product.title.length > maxLength) {
      const isTruncated =
        product.title.endsWith(indicator) ||
        product.title.length === maxLength + indicator.length;
      expect(
        isTruncated,
        `Title "${product.title}" exceeds ${maxLength} chars but is not truncated with "${indicator}"`
      ).toBe(true);
    }
  }
  logger.info("TC-U02: Title truncation check completed");
});

// TC-U03 — No broken images
Then("no product card should display a broken image icon", async function () {
  this.productPage = this.productPage || new ProductDetailPage(this.page);
  const count      = await this.productPage.getRelatedProductCount();

  for (let i = 0; i < count; i++) {
    const loaded = await this.productPage.isCardImageLoaded(i);
    expect(
      loaded,
      `Card #${i} has a broken or unloaded image — BUG-005`
    ).toBe(true);
  }
  logger.info(`TC-U03 PASS: All ${count} card images loaded successfully`);
});

// TC-U04 — Add to Cart button label
Then("the button label should read {string}", async function (expectedLabel) {
  this.productPage = this.productPage || new ProductDetailPage(this.page);
  const actualLabel = await this.productPage.getText(this.productPage.addToCartButton);
  expect(
    actualLabel.toLowerCase(),
    `Button label should be "${expectedLabel}"`
  ).toContain(expectedLabel.toLowerCase());
});

// TC-U05 — Watchlist button toggled state
Then("the watchlist button should reflect a toggled state", async function () {
  this.productPage  = this.productPage || new ProductDetailPage(this.page);
  const ariaLabel   = await this.productPage.getAttribute(
    this.productPage.addToWatchlistButton, "aria-label"
  ) || "";
  const isToggled   = /watching|remove|added/i.test(ariaLabel);
  expect(isToggled, `Watchlist button aria-label "${ariaLabel}" should reflect active state`).toBe(true);
});

// TC-U06 — Grid layout on desktop
Then("the related products grid should display correctly", async function () {
  this.productPage  = this.productPage || new ProductDetailPage(this.page);
  const count       = await this.productPage.getRelatedProductCount();

  expect(count, "At least one product should appear in the grid").toBeGreaterThan(0);
  expect(count, "No more than 6 products in the grid").toBeLessThanOrEqual(6);
  logger.info(`TC-U06 PASS: ${count} cards in grid layout`);
});

// TC-U07 — Mobile responsiveness
Then("the related products section should be visible on mobile", async function () {
  this.productPage  = this.productPage || new ProductDetailPage(this.page);
  const isVisible   = await this.productPage.isRelatedSectionVisible();
  expect(isVisible, "Related section must be visible on mobile viewport").toBe(true);
});

Then("the related product cards should be scrollable or stacked", async function () {
  this.productPage  = this.productPage || new ProductDetailPage(this.page);
  const count       = await this.productPage.getRelatedProductCount();
  expect(count, "At least one card should display on mobile").toBeGreaterThan(0);
  logger.info(`TC-U07 PASS: ${count} cards visible on mobile`);
});
