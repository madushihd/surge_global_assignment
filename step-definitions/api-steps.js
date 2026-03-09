

const { Given, When, Then } = require("@cucumber/cucumber");
const { expect }             = require("@playwright/test");
const config                 = require("../config/environments");
const JsonReader              = require("../utilities/jsonReader");
const logger                  = require("../utilities/logger");

// Auth setup

Given("I have a valid API authentication token", async function () {
  // In a real project, obtain an OAuth token from eBay Identity API
  // For testing: use a pre-configured test token from environment config
  this.authToken    = `Bearer ${config.api.appId || "test-api-token-placeholder"}`;
  this.apiRequest   = this.page.context().request;
  this.apiBaseURL   = config.apiBaseURL;
  logger.info("API auth token configured");
});

Given("I do not provide an API authentication token", async function () {
  this.authToken  = null;   // Explicitly no auth
  this.apiRequest = this.page.context().request;
  this.apiBaseURL = config.apiBaseURL;
  logger.info("No API auth token — testing 401 response");
});

// When Steps

When("I send a GET request to the search endpoint with category {string} and limit {int}", async function (category, limit) {
  const testData = JsonReader.load("api-test-data.json");
  const endpoint = `${this.apiBaseURL}${testData.relatedProductsAPI.endpoint}`;

  const headers  = this.authToken
    ? { Authorization: this.authToken, "Content-Type": "application/json" }
    : { "Content-Type": "application/json" };

  this.apiResponse = await this.apiRequest.get(endpoint, {
    headers,
    params: { q: category, limit, sort: "newlyListed" },
  });

  logger.info(`GET ${endpoint} — Status: ${this.apiResponse.status()}`);
});

When("I send a GET request with a non-existent product query", async function () {
  const testData  = JsonReader.load("api-test-data.json");
  const edgeCase  = testData.edgeCases.find((c) => c.scenario.includes("TC-A02"));
  const endpoint  = `${this.apiBaseURL}${testData.relatedProductsAPI.endpoint}`;

  this.apiResponse = await this.apiRequest.get(endpoint, {
    headers:  { Authorization: this.authToken },
    params:   edgeCase.params,
  });

  logger.info(`GET ${endpoint} with no-match query — Status: ${this.apiResponse.status()}`);
});

When("I send a GET request with price filter between {int} and {int} USD", async function (minPrice, maxPrice) {
  const testData = JsonReader.load("api-test-data.json");
  const endpoint = `${this.apiBaseURL}${testData.relatedProductsAPI.endpoint}`;

  this.apiResponse = await this.apiRequest.get(endpoint, {
    headers: { Authorization: this.authToken },
    params:  {
      q:          "leather wallet",
      filter:     `price:[${minPrice}..${maxPrice}],priceCurrency:USD`,
      limit:      6,
    },
  });

  this.priceFilter = { min: minPrice, max: maxPrice };
  logger.info(`Price-filtered request — Status: ${this.apiResponse.status()}`);
});

When("I send a GET request to the search endpoint", async function () {
  const testData = JsonReader.load("api-test-data.json");
  const endpoint = `${this.apiBaseURL}${testData.relatedProductsAPI.endpoint}`;
  const headers  = this.authToken
    ? { Authorization: this.authToken }
    : {};   // Missing auth for TC-A04

  this.apiResponse = await this.apiRequest.get(endpoint, {
    headers,
    params: { q: "wallet", limit: 6 },
  });

  logger.info(`GET ${endpoint} (auth=${!!this.authToken}) — Status: ${this.apiResponse.status()}`);
});

When("I send a GET request with invalid category ID {string}", async function (categoryId) {
  const testData = JsonReader.load("api-test-data.json");
  const endpoint = `${this.apiBaseURL}${testData.relatedProductsAPI.endpoint}`;

  this.apiResponse = await this.apiRequest.get(endpoint, {
    headers: { Authorization: this.authToken },
    params:  { q: "wallet", category_ids: categoryId, limit: 6 },
  });

  logger.info(`Invalid category request — Status: ${this.apiResponse.status()}`);
});

When("I send a GET request for category {string} with limit {int}", async function (categoryName, limit) {
  const testData = JsonReader.load("api-test-data.json");
  const endpoint = `${this.apiBaseURL}${testData.relatedProductsAPI.endpoint}`;

  this.apiResponse = await this.apiRequest.get(endpoint, {
    headers: { Authorization: this.authToken },
    params:  { q: categoryName, limit },
  });

  logger.info(`Category "${categoryName}" request — Status: ${this.apiResponse.status()}`);
});

// Then Steps 

Then("the response status code should be {int}", async function (expectedStatus) {
  const actualStatus = this.apiResponse.status();
  expect(actualStatus, `Expected HTTP ${expectedStatus}, received ${actualStatus}`).toBe(expectedStatus);
  logger.info(`Status assertion PASS: ${actualStatus} === ${expectedStatus}`);
});

Then("the response body should contain {string}", async function (fieldName) {
  const body = await this.apiResponse.json();
  expect(
    body,
    `Response body should contain field "${fieldName}"`
  ).toHaveProperty(fieldName);
});

Then("the response should return at most {int} items", async function (maxItems) {
  const body  = await this.apiResponse.json();
  const items = body.itemSummaries || [];
  expect(
    items.length,
    `Response should return at most ${maxItems} items, got ${items.length}`
  ).toBeLessThanOrEqual(maxItems);
});

Then("the response item count should be {int}", async function (expectedCount) {
  const body  = await this.apiResponse.json();
  const items = body.itemSummaries || [];
  expect(items.length, `Expected ${expectedCount} items, got ${items.length}`).toBe(expectedCount);
});

Then("all returned items should have prices between {int} and {int} USD", async function (minPrice, maxPrice) {
  const body  = await this.apiResponse.json();
  const items = body.itemSummaries || [];

  expect(items.length, "Response should have items to validate").toBeGreaterThan(0);

  for (const item of items) {
    const price = parseFloat(item.price?.value || "0");
    expect(
      price,
      `Item "${item.title}" price $${price} not within range $${minPrice}–$${maxPrice}`
    ).toBeGreaterThanOrEqual(minPrice);
    expect(
      price,
      `Item "${item.title}" price $${price} not within range $${minPrice}–$${maxPrice}`
    ).toBeLessThanOrEqual(maxPrice);
  }
  logger.info(`TC-A03 PASS: All ${items.length} items within price range $${minPrice}–$${maxPrice}`);
});

Then("the response should return between {int} and {int} items", async function (min, max) {
  const body  = await this.apiResponse.json();
  const items = body.itemSummaries || [];
  expect(items.length, `Expected ${min}–${max} items, got ${items.length}`).toBeGreaterThanOrEqual(min);
  expect(items.length, `Expected ${min}–${max} items, got ${items.length}`).toBeLessThanOrEqual(max);
});
