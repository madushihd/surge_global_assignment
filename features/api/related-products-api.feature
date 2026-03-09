
#  Feature: Related Best Sellers — API Contract Tests
#  Platform: eBay Browse API
#  Mapped to: TC-A01 – TC-A05 (Manual Test Suite Q3)
#  Tags: @api @regression

@api @regression
Feature: Related Best Seller Products — API Contract Validation

  # TC-A01 — Valid Category Returns Products
  @TC-A01 @smoke
  Scenario: Valid category search returns related products
    Given I have a valid API authentication token
    When I send a GET request to the search endpoint with category "Wallets" and limit 6
    Then the response status code should be 200
    And the response body should contain "itemSummaries"
    And the response should return at most 6 items

  # TC-A02 — Empty Result Handled Gracefully
  @TC-A02 @negative
  Scenario: Search with no matching products returns empty result gracefully
    Given I have a valid API authentication token
    When I send a GET request with a non-existent product query
    Then the response status code should be 200
    And the response body should contain "itemSummaries"
    And the response item count should be 0

  # TC-A03 — Price Filter Enforced in Response
  @TC-A03
  Scenario: API enforces price filter in the response data
    Given I have a valid API authentication token
    When I send a GET request with price filter between 20 and 40 USD
    Then the response status code should be 200
    And all returned items should have prices between 20 and 40 USD

  # TC-A04 — Unauthorised Request Returns 401
  @TC-A04 @security @negative
  Scenario: Request without authentication token returns 401
    Given I do not provide an API authentication token
    When I send a GET request to the search endpoint
    Then the response status code should be 401

  # TC-A05 — Invalid Category ID Returns 400
  @TC-A05 @negative
  Scenario: Request with invalid category ID returns 400
    Given I have a valid API authentication token
    When I send a GET request with invalid category ID "INVALID_CATEGORY_999999"
    Then the response status code should be 400

  # TC-A01 — Data-Driven: Multiple Category Searches
  @api @data-driven
  Scenario Outline: API returns valid products for different categories
    Given I have a valid API authentication token
    When I send a GET request for category "<categoryName>" with limit 6
    Then the response status code should be 200
    And the response should return between 1 and 6 items

    Examples:
      | categoryName             |
      | Wallets                  |
      | Cell Phones & Smartphones|
      | Watches                  |
