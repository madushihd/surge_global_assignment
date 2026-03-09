


const BasePage = require("./BasePage");
const logger   = require("../utilities/logger");

class SearchPage extends BasePage {
  constructor(page) {
    super(page);

    this.searchInput   = page.locator('#gh-ac, input[aria-label="Search for anything"]');
    this.searchButton  = page.locator('#gh-btn, button[type="submit"][aria-label="Search"]');
    this.resultItems   = page.locator('.s-item:not(.s-item--placeholder)');
    this.resultCount   = page.locator('.srp-controls__count-heading span');
    this.categoryFilter = page.locator('.x-refine__main__list--bd');
  }

  async searchFor(keyword) {
    logger.info(`Searching for: ${keyword}`);
    await this.safeFill(this.searchInput, keyword, "Search box");
    await this.safeClick(this.searchButton, "Search button");
    await this.waitForVisible(this.resultItems.first(), 15_000);
  }

  async getResultCount() {
    const text = await this.getText(this.resultCount);
    return parseInt(text.replace(/[^0-9]/g, ""), 10);
  }

  async getFirstResultTitle() {
    return this.getText(this.resultItems.first().locator('.s-item__title'));
  }

  async clickFirstResult() {
    await this.safeClick(this.resultItems.first(), "First search result");
  }

  async isOnSearchResultsPage() {
    return this.page.url().includes("/sch/");
  }
}

module.exports = SearchPage;
