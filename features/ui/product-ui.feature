
#  Feature: Product Page — UI Validation Tests
#  Platform: eBay Product Detail Page
#  Mapped to: TC-U01 – TC-U07 (Manual Test Suite Q3)
#  Tags: @ui @regression


@ui @regression
Feature: Product Page — UI Validation

  As a QA Engineer,
  I want to verify that the product page and related product cards
  render correctly with all required visual attributes.

  Background:
    Given I am on the eBay staging environment
    And I navigate to the wallet product detail page

  # TC-U01 — Required Card Attributes
  @TC-U01 @smoke
  Scenario: Each related product card displays required attributes
    When I scroll to the related products section
    Then each related product card should display:
      | attribute |
      | image     |
      | title     |
      | price     |

  # TC-U02 — Title Truncation
  @TC-U02
  Scenario: Long product titles are truncated with an ellipsis
    When I scroll to the related products section
    Then product titles longer than 80 characters should be truncated with "..."

  # TC-U03 — Broken Image Placeholder
  @TC-U03 @negative
  Scenario: Broken product image shows a placeholder instead of broken icon
    When I scroll to the related products section
    Then no product card should display a broken image icon

  # TC-U04 — Add to Cart Button Styling
  @TC-U04
  Scenario: Add to Cart button is visible and correctly labelled
    Then the "Add to cart" button should be visible
    And the button label should read "Add to cart"

  # TC-U05 — Add to Watchlist Button Toggle
  @TC-U05
  Scenario: Add to Watchlist button changes state after click
    Given I am logged in as a registered user
    And I navigate to the wallet product detail page
    When I click the "Add to Watchlist" button
    Then the watchlist button should reflect a toggled state

  # TC-U06 — Related Section Layout (Desktop)
  @TC-U06
  Scenario: Related products section renders in correct grid layout on desktop
    When I scroll to the related products section
    Then the related products grid should display correctly

  # TC-U07 — Responsive Layout on Mobile
  @TC-U07 @mobile
  Scenario: Related products section is usable on mobile viewport
    Given I set the viewport to "mobile"
    When I scroll to the related products section
    Then the related products section should be visible on mobile
    And the related product cards should be scrollable or stacked
