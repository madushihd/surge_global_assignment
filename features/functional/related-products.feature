
#  Feature: Related Best Seller Products — Functional Tests
#  Platform: eBay Product Detail Page
#  Mapped to: TC-F01 – TC-F10 (Manual Test Suite Q3)
#  Tags: @functional @regression


@functional @regression
Feature: Related Best Seller Products — Functional Behaviour

  As a buyer on eBay,
  I want to see related best seller products on a product page
  So that I can discover relevant items within the same category and price range.

  Background:
    Given I am on the eBay staging environment
    And I navigate to the wallet product detail page

  # TC-F01 — Section Visibility
  @smoke @TC-F01
  Scenario: Related Best Sellers section is visible on product page
    When I scroll to the related products section
    Then the "Related Best Sellers" section should be visible

  # TC-F02 — Max Count Enforcement
  @smoke @TC-F02
  Scenario: Maximum of 6 related products are displayed
    When I scroll to the related products section
    Then the number of related product cards should not exceed 6
    And at least 1 related product card should be displayed

  # TC-F03 — Category Filter Enforcement
  @TC-F03
  Scenario: All related products belong to the same category as the main product
    When I collect all related product details
    Then all related products should belong to the "Wallets" category

  # TC-F04 — Price Range Filter (within ±20%)
  @TC-F04
  Scenario: All related product prices are within 20% of the main product price
    When I collect all related product details
    Then every related product price should be within 20% of the main product price

  # TC-F05 — See All Button Navigation
  @TC-F05
  Scenario: 'See All' button navigates to the correct category page
    When I click the "See All" button in the related section
    Then I should be navigated to a page containing "Wallets" products

  # TC-F06 — Like Button (Authenticated User)
  @TC-F06
  Scenario: Like button toggles state for a logged-in user
    Given I am logged in as a registered user
    And I navigate to the wallet product detail page
    When I scroll to the related products section
    And I click the Like button on the first related product card
    Then the Like button should show an active/saved state

  # TC-F06b — Like Button (Guest User — login redirect)
  @TC-F06b
  Scenario: Like button prompts login for guest user
    Given I am not logged in
    When I scroll to the related products section
    And I click the Like button on the first related product card
    Then I should be prompted to sign in

  # TC-F07 — Add to Cart (Authenticated User)
  @TC-F07
  Scenario: Add to Cart button is functional for a logged-in user
    Given I am logged in as a registered user
    And I navigate to the wallet product detail page
    Then the "Add to cart" button should be visible and enabled

  # TC-F08 — Add to Watchlist (Authenticated User)
  @TC-F08
  Scenario: Add to Watchlist button is functional for a logged-in user
    Given I am logged in as a registered user
    And I navigate to the wallet product detail page
    When I click the "Add to Watchlist" button
    Then the watchlist confirmation should be displayed

  # TC-F09 — API Failure Graceful Degradation
  @TC-F09 @negative
  Scenario: Related section handles API failure gracefully
    Given the recommendation API is mocked to return an error
    When I navigate to the wallet product detail page
    Then the page should not display a broken or empty layout
    And the main product section should still be visible

  # TC-F10 — Data-Driven: Multiple Products Across Categories
  @TC-F10 @data-driven
  Scenario Outline: Related products respect category filter for multiple product types
    Given I navigate to the "<productType>" product detail page
    When I scroll to the related products section
    Then the number of related product cards should not exceed 6
    And all related products should belong to the "<expectedCategory>" category

    Examples:
      | productType | expectedCategory         |
      | wallet      | Wallets                  |
      | phone       | Cell Phones & Smartphones|
      | watch       | Watches                  |
