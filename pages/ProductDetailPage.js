

const BasePage = require("./BasePage");
const logger   = require("../utilities/logger");
const { expect } = require("@playwright/test");

class ProductDetailPage extends BasePage {
  constructor(page) {
    super(page);

    // Main Product Locators 
    this.mainProductTitle       = page.locator('[data-testid="x-item-title"]').first();
    this.mainProductPrice       = page.locator('[data-testid="x-price-section"] .x-price-primary span').first();
    this.addToCartButton        = page.locator('[data-testid="atc-button"], #btnCart, button:has-text("Add to cart")').first();
    this.addToWatchlistButton   = page.locator('[data-testid="watchlist-button"], #vi-atw-btn, button:has-text("Add to watchlist")').first();
    this.productImageGallery    = page.locator('[data-testid="ux-image-carousel"], .ux-image-carousel-item img').first();
    this.productDetailsSection  = page.locator('[data-testid="x-item-specifics"], .ux-layout-section--features');

    // Related Best Sellers Locators
    this.relatedSection         = page.locator('[data-testid="related-items-section"], .merch-mods, section:has-text("Related sponsored items")').first();
    this.relatedSectionHeading  = page.locator('h2:has-text("Related"), h3:has-text("Related"), .section-title:has-text("Related")').first();
    this.relatedProductCards    = page.locator('[data-testid="related-item-card"], .merch-mods .s-item, .related-items .s-item');
    this.seeAllButton           = page.locator('a:has-text("See all"), button:has-text("See all"), [data-testid="see-all-link"]').first();

    // Product Card Child Locators (relative — use .nth()) ─
    this.cardImageSelector      = 'img[src], img[data-src]';
    this.cardTitleSelector      = '.s-item__title, [data-testid="item-title"]';
    this.cardPriceSelector      = '.s-item__price, [data-testid="item-price"]';
    this.cardLikeButtonSelector = '[data-testid="like-button"], .btn-like, button[aria-label*="watch"], button[aria-label*="save"]';
    this.cardAddToCartSelector  = 'button:has-text("Add to cart"), [data-testid="card-atc"]';
  }

  // Navigation

  async goToProductPage(itemId) {
    const url = `${this.page.context()._options.baseURL}/itm/${itemId}`;
    logger.info(`Opening product page: ${url}`);
    await this.navigate(url);
    await this.waitForProductPageLoad();
  }

  async goToProductPageByURL(url) {
    logger.info(`Opening product page by URL: ${url}`);
    await this.navigate(url);
    await this.waitForProductPageLoad();
  }

  async waitForProductPageLoad() {
    // Wait for critical elements — not full network idle (too slow on eBay)
    await this.page.waitForLoadState("domcontentloaded");
    await this.waitForVisible(this.mainProductTitle, 15_000).catch(() => {
      logger.warn("Main product title not visible within 15s — page may still be loading");
    });
  }

  // Main Product Actions 

  async getMainProductTitle() {
    return this.getText(this.mainProductTitle);
  }

  async getMainProductPrice() {
    const raw = await this.getText(this.mainProductPrice);
    return raw.replace(/[^0-9.]/g, "");   // strip currency symbols → "29.99"
  }

  async clickAddToCart() {
    logger.info("Clicking Add to Cart button");
    await this.safeClick(this.addToCartButton, "Add to Cart");
  }

  async clickAddToWatchlist() {
    logger.info("Clicking Add to Watchlist button");
    await this.safeClick(this.addToWatchlistButton, "Add to Watchlist");
  }

  async isAddToCartButtonVisible() {
    return this.isVisible(this.addToCartButton);
  }

  async isAddToWatchlistButtonVisible() {
    return this.isVisible(this.addToWatchlistButton);
  }

  // Related Best Sellers Section 

  async isRelatedSectionVisible() {
    await this.scrollToBottom();
    return this.isVisible(this.relatedSection);
  }

  async waitForRelatedSection(customTimeout = 10_000) {
    logger.info("Waiting for Related Best Sellers section");
    await this.scrollToElement(this.relatedSection);
    await this.waitForVisible(this.relatedSection, customTimeout);
  }

  
   // Returns the count of related product cards currently displayed.
   
  async getRelatedProductCount() {
    await this.waitForRelatedSection();
    const count = await this.countElements(this.relatedProductCards);
    logger.info(`Related product count: ${count}`);
    return count;
  }

 
  async getAllRelatedProducts() {
    await this.waitForRelatedSection();
    const cards  = this.relatedProductCards;
    const count  = await cards.count();
    const result = [];

    for (let i = 0; i < count; i++) {
      const card  = cards.nth(i);
      const title = await card.locator(this.cardTitleSelector).innerText().catch(() => "");
      const rawPrice = await card.locator(this.cardPriceSelector).innerText().catch(() => "0");
      const price = parseFloat(rawPrice.replace(/[^0-9.]/g, "")) || 0;
      const hasImage = await card.locator(this.cardImageSelector).isVisible().catch(() => false);

      result.push({ index: i, title: title.trim(), price, hasImage });
    }

    logger.info(`Collected ${result.length} related product(s)`);
    return result;
  }

  // Product Card Interactions

  // Get the title of a specific product card by zero-based index.

  async getRelatedProductTitle(index) {
    const card = this.relatedProductCards.nth(index);
    return this.getText(card.locator(this.cardTitleSelector));
  }

  // Get the price of a specific product card (as raw string).
  
  async getRelatedProductPrice(index) {
    const card = this.relatedProductCards.nth(index);
    return this.getText(card.locator(this.cardPriceSelector));
  }

 
  isPriceWithinRange(mainProductPrice, relatedPrice, tolerancePercent = 20) {
    const lower = mainProductPrice * (1 - tolerancePercent / 100);
    const upper = mainProductPrice * (1 + tolerancePercent / 100);
    const inRange = relatedPrice >= lower && relatedPrice <= upper;
    logger.info(
      `Price check: main=${mainProductPrice}, related=${relatedPrice}, ` +
      `range=[${lower.toFixed(2)}, ${upper.toFixed(2)}], inRange=${inRange}`
    );
    return inRange;
  }

  
   // TC-F06 — Click Like button on a specific product card.
   
  async clickLikeButton(cardIndex = 0) {
    const card       = this.relatedProductCards.nth(cardIndex);
    const likeButton = card.locator(this.cardLikeButtonSelector);
    logger.info(`Clicking Like button on card #${cardIndex}`);
    await this.safeClick(likeButton, `Like button card #${cardIndex}`);
    return likeButton;
  }

  
  // TC-F06 — Check if Like button shows an active/toggled state.
   
  async isLikeButtonActive(cardIndex = 0) {
    const card       = this.relatedProductCards.nth(cardIndex);
    const likeButton = card.locator(this.cardLikeButtonSelector);
    const ariaLabel  = await this.getAttribute(likeButton, "aria-label") || "";
    const classList  = await this.getAttribute(likeButton, "class")      || "";
    return ariaLabel.toLowerCase().includes("saved") ||
           classList.includes("active") ||
           classList.includes("liked");
  }

  //Check whether a product card's image loads (not broken).
   
  async isCardImageLoaded(cardIndex = 0) {
    const card  = this.relatedProductCards.nth(cardIndex);
    const image = card.locator(this.cardImageSelector).first();

    return this.page.evaluate((imgEl) => {
      return imgEl.complete && imgEl.naturalWidth > 0;
    }, await image.elementHandle());
  }

  // See All Button 

  async isSeeAllButtonVisible() {
    return this.isVisible(this.seeAllButton);
  }

  // TC-F05 — Click 'See All' and capture the resulting URL.

  async clickSeeAll() {
    logger.info("Clicking See All button");
    const [newPage] = await Promise.all([
      this.page.context().waitForEvent("page").catch(() => null),
      this.safeClick(this.seeAllButton, "See All"),
    ]);
    if (newPage) {
      await newPage.waitForLoadState("domcontentloaded");
      return newPage.url();
    }
    return this.page.url();
  }

  // Login Flow (for auth-required scenarios)

  async isLoginPromptVisible() {
    return this.isVisible('text="Sign in"').catch(() => false);
  }
}

module.exports = ProductDetailPage;
