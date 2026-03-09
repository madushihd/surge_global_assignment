# eBay QA Automation Framework
### Related Best Seller Products — QA Lead Assessment
**Stack:** Playwright · JavaScript · Cucumber BDD · Page Object Model · Allure Reports

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Tech Stack](#2-tech-stack)
3. [Framework Architecture](#3-framework-architecture)
4. [Folder Structure](#4-folder-structure)
5. [Prerequisites](#5-prerequisites)
6. [Installation & Setup](#6-installation--setup)
7. [Environment Configuration](#7-environment-configuration)
8. [Running Tests](#8-running-tests)
9. [Test Tags Reference](#9-test-tags-reference)
10. [Reports](#10-reports)
11. [CI/CD Integration](#11-cicd-integration)
12. [Page Object Model](#12-page-object-model)
13. [JSON Data-Driven Testing](#13-json-data-driven-testing)
14. [BDD Structure](#14-bdd-structure)
15. [Best Practices Applied](#15-best-practices-applied)
16. [Test Coverage Matrix](#16-test-coverage-matrix)
17. [Troubleshooting](#17-troubleshooting)

---

## 1. Project Overview

This is an enterprise-level test automation framework built for the **eBay Related Best Seller Products** feature on the Product Detail Page (PDP).

The framework automates the manual test suite defined in the QA Lead Assessment (Q3 — Full Test Suite), covering:

| Test Type      | Cases Automated       | Manual Reference     |
|----------------|-----------------------|----------------------|
| Functional     | TC-F01 – TC-F10       | Q3 → Functional      |
| UI Validation  | TC-U01 – TC-U07       | Q3 → UI              |
| API Contract   | TC-A01 – TC-A05       | Q3 → API             |
| Negative       | TC-F09, TC-A04–A05    | Q3 → Negative        |
| Data-Driven    | TC-F10, API Outline   | Scenario Outlines    |

**Feature Under Test:**
- Related Best Sellers section (count, category filter, price range)
- Add to Cart / Add to Watchlist buttons
- Like button (authenticated + guest)
- See All navigation
- API response structure and error handling

---

## 2. Tech Stack

| Tool / Library            | Version   | Purpose                              |
|---------------------------|-----------|--------------------------------------|
| Playwright                | ^1.42.0   | Browser automation engine            |
| @cucumber/cucumber        | ^10.3.1   | BDD framework (Gherkin → steps)      |
| allure-cucumberjs         | ^2.15.1   | Rich HTML test reporting             |
| cucumber-html-reporter    | ^7.1.1    | Lightweight HTML reports             |
| winston                   | ^3.12.0   | Structured logging                   |
| dotenv                    | ^16.4.5   | Environment variable management      |
| Node.js                   | ≥ 20.x    | Runtime                              |

---

## 3. Framework Architecture

```
Feature Files (.feature)
        │
        ▼
Step Definitions (.js)
        │  uses
        ▼
Page Objects (POM)          ←── Test Data (JSON)
        │  extends                     │
        ▼                              ▼
BasePage.js              JsonReader Utility
        │
        ▼
Playwright Page/Browser
        │
        ▼
Hooks (Before/After)
  • Browser lifecycle
  • Screenshots on fail
  • Allure reporting
        │
        ▼
Reports (Allure + HTML)
```

---

## 4. Folder Structure

```
automation-framework/
│
├── features/                        # Gherkin feature files
│   ├── functional/
│   │   └── related-products.feature # TC-F01–F10
│   ├── ui/
│   │   └── product-ui.feature       # TC-U01–U07
│   └── api/
│       └── related-products-api.feature # TC-A01–A05
│
├── step-definitions/                # Cucumber step implementations
│   ├── functional-steps.js
│   ├── ui-steps.js
│   └── api-steps.js
│
├── pages/                           # Page Object Model classes
│   ├── BasePage.js                  # Shared methods for all pages
│   ├── ProductDetailPage.js         # eBay PDP (main feature page)
│   ├── LoginPage.js                 # Sign-in flow
│   └── SearchPage.js                # Search results page
│
├── test-data/                       # JSON test data (data-driven)
│   ├── products.json                # Product test data (wallet/phone/watch)
│   ├── users.json                   # User credentials (logged-in/guest/new)
│   ├── api-test-data.json           # API params, expected responses
│   └── ui-test-data.json            # Viewports, card attribute rules
│
├── utilities/                       # Shared utility classes
│   ├── browserManager.js            # Playwright browser lifecycle
│   ├── jsonReader.js                # Cached JSON data loader
│   └── logger.js                    # Winston logger (console + file)
│
├── helpers/                         # Domain-specific helpers
│   ├── priceHelper.js               # ±20% price tolerance logic
│   ├── waitHelper.js                # Smart wait strategies
│   └── reportHelper.js             # Allure label/severity helpers
│
├── hooks/
│   └── hooks.js                     # Before/After hooks (browser + screenshots)
│
├── config/
│   ├── environments.js              # Env-aware config factory
│   ├── .env.staging                 # Staging environment variables
│   ├── .env.production              # Production environment variables
│   └── .env.example                 # Safe template (committed to git)
│
├── reports/
│   ├── allure-results/              # Raw Allure results (auto-generated)
│   ├── allure-report/               # Generated Allure HTML report
│   ├── cucumber-report/             # Cucumber HTML + JSON reports
│   └── cucumber-report-config.js   # HTML reporter configuration
│
├── screenshots/
│   ├── passed/                      # Screenshots from passing tests
│   └── failed/                      # Auto-captured on test failure
│
├── logs/                            # Winston log files
│   ├── test-run.log                 # Full run log
│   └── errors.log                   # Errors only
│
├── .github/
│   └── workflows/
│       └── qa-automation.yml        # GitHub Actions CI pipeline
│
├── cucumber.js                      # Cucumber runner configuration
├── playwright.config.js             # Playwright browser/device config
├── Jenkinsfile                      # Jenkins declarative pipeline
├── package.json                     # Dependencies and npm scripts
└── .gitignore
```

---

## 5. Prerequisites

Ensure the following are installed on your machine before setup:

| Requirement  | Minimum Version | Check Command           |
|--------------|-----------------|-------------------------|
| Node.js      | 20.x            | `node --version`        |
| npm          | 9.x             | `npm --version`         |
| Git          | 2.x             | `git --version`         |
| Java (JDK)   | 11+ (Allure)    | `java -version`         |
| Allure CLI   | 2.x             | `allure --version`      |

### Install Allure CLI

**macOS (Homebrew):**
```bash
brew install allure
```

**Windows (Scoop):**
```bash
scoop install allure
```

**Linux:**
```bash
sudo apt-add-repository ppa:qameta/allure
sudo apt-get update
sudo apt-get install allure
```

---

## 6. Installation & Setup

### Step 1 — Clone the Repository
```bash
git clone https://github.com/your-org/ebay-qa-automation.git
cd ebay-qa-automation/automation-framework
```

### Step 2 — Install Node Dependencies
```bash
npm ci
```
> Use `npm ci` (not `npm install`) in CI environments — it installs exact versions from `package-lock.json`.

### Step 3 — Install Playwright Browsers
```bash
# Install all browsers (chromium, firefox, webkit)
npx playwright install

# Or install a specific browser only
npx playwright install chromium
npx playwright install firefox
npx playwright install webkit

# Install with system dependencies (required on Linux/CI)
npx playwright install --with-deps
```

### Step 4 — Configure Environment
```bash
# Copy the example template
cp config/.env.example config/.env.staging

# Open and fill in your values
nano config/.env.staging
```

**Minimum required values:**
```env
ENV=staging
BASE_URL=https://www.ebay.com
API_BASE_URL=https://api.ebay.com
TEST_USER_EMAIL=your-test-account@example.com
TEST_USER_PASSWORD=your-test-password
EBAY_APP_ID=your-ebay-developer-app-id
```

### Step 5 — Verify Setup
```bash
# Run a quick smoke test to confirm everything works
npm run test:smoke
```

Expected output:
```
✓ Related Best Sellers section is visible on product page
✓ Maximum of 6 related products are displayed
✓ Each related product card displays required attributes

3 scenarios (3 passed)
8 steps (8 passed)
```

---

## 7. Environment Configuration

The framework uses a `.env.<environment>` pattern. The active environment is set via the `ENV` variable.

### Available Environment Variables

| Variable               | Default        | Description                          |
|------------------------|----------------|--------------------------------------|
| `ENV`                  | `staging`      | Active environment (`staging`/`production`) |
| `BASE_URL`             | eBay staging   | Base URL for UI tests                |
| `API_BASE_URL`         | eBay API       | Base URL for API tests               |
| `BROWSER`              | `chromium`     | Browser engine (`chromium`/`firefox`/`webkit`) |
| `HEADLESS`             | `true`         | `false` to see the browser window    |
| `TIMEOUT`              | `30000`        | Default action timeout (ms)          |
| `RETRY`                | `1`            | Number of test retries on failure    |
| `TEST_USER_EMAIL`      | —              | Test account email                   |
| `TEST_USER_PASSWORD`   | —              | Test account password                |
| `EBAY_APP_ID`          | —              | eBay Developer API App ID            |
| `ENABLE_SCREENSHOTS`   | `true`         | Capture screenshots on failure       |
| `ENABLE_TRACE`         | `true`         | Capture Playwright traces            |
| `ENABLE_VIDEO_RECORDING` | `false`      | Record video (slow; use for debug)   |
| `LOG_LEVEL`            | `info`         | Log level (`debug`/`info`/`warn`/`error`) |

### Switching Environments
```bash
# Run against staging (default)
npm run test:staging

# Run against production (smoke only — read-only tests)
npm run test:prod

# Override inline
ENV=staging BROWSER=firefox npm run test:smoke
```

---

## 8. Running Tests

### Quick Reference

```bash
# All tests (default profile)
npm test

# By test type
npm run test:smoke          # @smoke tests only (fast gate)
npm run test:functional     # TC-F01–F10
npm run test:ui             # TC-U01–U07
npm run test:api            # TC-A01–A05
npm run test:regression     # Full regression suite

# By browser
npm run test:chrome         # Chromium
npm run test:firefox        # Firefox
npm run test:webkit         # WebKit / Safari

# Headed mode (shows browser window — useful for debugging)
npm run test:headed

# By environment
npm run test:staging
npm run test:prod
```

### Run by Cucumber Tag

```bash
# Single tag
npx cucumber-js --tags @smoke
npx cucumber-js --tags @TC-F01

# Multiple tags (AND)
npx cucumber-js --tags "@functional and @smoke"

# Multiple tags (OR)
npx cucumber-js --tags "@functional or @ui"

# Exclude a tag
npx cucumber-js --tags "not @wip"

# Complex expression
npx cucumber-js --tags "@regression and not @wip"
```

### Run a Specific Feature File

```bash
npx cucumber-js features/functional/related-products.feature
npx cucumber-js features/api/related-products-api.feature
```

### Run a Specific Scenario by Line Number

```bash
npx cucumber-js features/functional/related-products.feature:28
```

### Run with Custom Browser + Environment

```bash
ENV=staging BROWSER=firefox HEADLESS=false npx cucumber-js --tags @smoke
```

### Parallel Execution

Parallel workers are configured in `cucumber.js`. Default is `2` workers.

```bash
# Override workers inline
npx cucumber-js --parallel 4 --tags @regression
```

---

## 9. Test Tags Reference

| Tag            | Purpose                                          |
|----------------|--------------------------------------------------|
| `@smoke`       | Critical path tests — run on every push          |
| `@regression`  | Full test suite — run nightly                    |
| `@functional`  | Functional behaviour tests (TC-F series)         |
| `@ui`          | UI validation tests (TC-U series)                |
| `@api`         | API contract tests (TC-A series)                 |
| `@negative`    | Negative / error scenario tests                  |
| `@data-driven` | Scenario Outline tests with multiple data sets   |
| `@mobile`      | Mobile viewport tests (sets 375×812)             |
| `@flaky`       | Flaky tests — automatically retried once         |
| `@trace`       | Enables Playwright trace collection for scenario |
| `@wip`         | Work in progress — excluded from CI runs         |
| `@TC-F01`      | Directly maps to manual test case ID             |

---

## 10. Reports

### Allure Report (Recommended)

```bash
# Generate Allure report from results
npm run allure:generate

# Open the generated report in browser
npm run allure:open

# Serve live during/after a test run
npm run allure:serve
```

**Allure report location:** `reports/allure-report/index.html`

**What Allure shows:**
- Pass/fail rate by feature, scenario, and step
- Full execution timeline
- Screenshot attachments on failure
- Severity labels (blocker/critical/normal)
- Test case ID traceability links
- Historical trend charts (when integrated with CI)

### Cucumber HTML Report

```bash
# Generate from existing JSON results
npm run report:html
```

**Report location:** `reports/cucumber-report/cucumber-report.html`

### Clean All Reports

```bash
npm run clean
```

---

## 11. CI/CD Integration

### GitHub Actions

The pipeline file is at `.github/workflows/qa-automation.yml`.

**Triggers:**
- Every push to `main` or `develop` → Smoke tests
- Every PR to `main` → Smoke tests
- Nightly at 02:00 UTC → Full regression (all 3 browsers in parallel)
- Manual `workflow_dispatch` → Choose browser, tags, environment

**Required GitHub Secrets:**

| Secret Name           | Description                    |
|-----------------------|--------------------------------|
| `TEST_USER_EMAIL`     | Test account email             |
| `TEST_USER_PASSWORD`  | Test account password          |
| `EBAY_APP_ID`         | eBay Developer API App ID      |

Add secrets at: `GitHub Repo → Settings → Secrets and variables → Actions`

**After first run:**
- Allure report is auto-deployed to GitHub Pages
- Screenshots and reports are archived as workflow artifacts (30-day retention)

### Jenkins

The `Jenkinsfile` at the root provides a Declarative Pipeline.

**Requirements:**
- Jenkins Allure Plugin
- Jenkins Cucumber Reports Plugin
- Docker available on the agent (uses official Playwright image)

**Required Jenkins Credentials (Manage Credentials → Global):**

| Credential ID              | Type   |
|----------------------------|--------|
| `ebay-test-user-email`     | Secret text |
| `ebay-test-user-password`  | Secret text |
| `ebay-app-id`              | Secret text |

### GitLab CI (manual addition)

Add a `.gitlab-ci.yml` file at the root with:
```yaml
image: mcr.microsoft.com/playwright:v1.42.0-jammy

stages:
  - smoke
  - regression

smoke:
  stage: smoke
  script:
    - cd automation-framework && npm ci && npm run test:smoke
  artifacts:
    paths: [automation-framework/reports/]
    expire_in: 7 days

regression:
  stage: regression
  only: [schedules]
  script:
    - cd automation-framework && npm ci && npm run test:regression
  artifacts:
    paths: [automation-framework/reports/, automation-framework/screenshots/]
    expire_in: 30 days
```

---

## 12. Page Object Model

Every page class follows the same pattern:

```
BasePage (base class)
    │
    ├── ProductDetailPage   — Main PDP + Related section
    ├── LoginPage           — eBay sign-in flow
    └── SearchPage          — Search results
```

### BasePage — Shared Methods

| Method                          | Purpose                                          |
|---------------------------------|--------------------------------------------------|
| `navigate(url)`                 | Go to URL with domcontentloaded wait             |
| `waitForVisible(locator)`       | Wait for element to be visible                   |
| `waitForAttached(locator)`      | Wait for element to be in DOM                    |
| `safeClick(locator)`            | Scroll into view → wait visible → click          |
| `safeFill(locator, value)`      | Clear → fill (avoids autocomplete issues)        |
| `getText(locator)`              | Get trimmed inner text                           |
| `getAttribute(locator, attr)`   | Get element attribute value                      |
| `isVisible(locator)`            | Boolean check — never throws                     |
| `countElements(locator)`        | Count matching elements                          |
| `assertVisible(locator)`        | Playwright expect assertion                      |
| `assertContainsText(loc, text)` | Text content assertion                           |
| `captureScreenshot(name)`       | Save to screenshots/passed/                      |
| `captureFailureScreenshot(name)`| Save to screenshots/failed/                     |

### How Locators Are Defined

```js
// ✅ Good — descriptive names, grouped by section
this.relatedSection      = page.locator('[data-testid="related-items-section"]');
this.relatedProductCards = page.locator('[data-testid="related-item-card"]');
this.seeAllButton        = page.locator('a:has-text("See all")').first();

// ❌ Avoid — inline selectors scattered across step definitions
await page.locator('#someId').click();
```

**Fallback locator pattern (multiple selectors):**
```js
// If first selector fails, Playwright tries the next
this.addToCartButton = page.locator(
  '[data-testid="atc-button"], #btnCart, button:has-text("Add to cart")'
).first();
```

---

## 13. JSON Data-Driven Testing

### Loading Data

```js
const JsonReader = require('../utilities/jsonReader');

// Load full file
const products = JsonReader.load('products.json');

// Load nested key via dot notation
const price = JsonReader.get('products.json', 'walletProduct.price');

// Convenience methods
const product = JsonReader.getProductData('wallet');   // → walletProduct object
const user    = JsonReader.getUserData('loggedInUser'); // → credentials object
```

### Scenario Outline with JSON Data

```gherkin
Scenario Outline: Related products respect category filter
  Given I navigate to the "<productType>" product detail page
  Then all related products should belong to the "<expectedCategory>" category

  Examples:
    | productType | expectedCategory          |
    | wallet      | Wallets                   |
    | phone       | Cell Phones & Smartphones |
    | watch       | Watches                   |
```

The step definition resolves `productType` → JSON key → loads product data dynamically. **One test, three datasets, zero code duplication.**

### Adding a New Test Dataset

1. Add entry to the relevant JSON file in `test-data/`
2. Add the mapping key in the step definition if needed
3. Add a row to the `Examples:` table in the feature file

No framework code changes required.

---

## 14. BDD Structure

### Feature File Anatomy

```gherkin
@functional @regression          ← Feature-level tags (apply to all scenarios)
Feature: Related Best Seller Products

  Background:                    ← Runs before EVERY scenario in this file
    Given I am on the eBay staging environment
    And I navigate to the wallet product detail page

  @smoke @TC-F01                 ← Scenario-level tags
  Scenario: Section is visible   ← Maps to TC-F01 in manual test suite
    When I scroll to the related products section
    Then the "Related Best Sellers" section should be visible
```

### Step Naming Conventions

| Convention                       | Example                                    |
|----------------------------------|--------------------------------------------|
| Given — system state / setup     | `Given I am logged in as a registered user` |
| When — user action               | `When I click the "See All" button`        |
| Then — assertion / verification  | `Then the section should be visible`       |
| Parameterised with `{string}`    | `Then the "{string}" section should be visible` |
| Parameterised with `{int}`       | `Then count should not exceed {int}`       |

### Hooks Execution Order

```
BeforeAll  → Launch shared browser instance
  Before   → Create isolated context + page per scenario
    Scenario steps execute
  After    → Screenshot on fail → Close context
AfterAll   → Close browser
```

---

## 15. Best Practices Applied

### Reusability
- `BasePage.js` — all common Playwright actions in one place; no duplication
- `JsonReader` — single utility for all JSON access across the framework
- `PriceHelper` — price validation logic reused in UI and API tests
- `WaitHelper.retry()` — retry pattern applied to any flaky operation

### Maintainability
- Locators are **only defined in Page Object files** — update in one place when UI changes
- Test data is **only in JSON files** — no hardcoded values in step definitions
- Environment config is **centralised** in `config/environments.js` — one change applies everywhere

### Scalability
- New feature = new Page Object + new feature file + new step definitions (no changes to existing files)
- New test environment = new `.env.<environment>` file only
- New browser = add to `playwright.config.js` projects array

### Handling Dynamic Locators
```js
// Use text-based fallback selectors
page.locator('a:has-text("See all"), [data-testid="see-all-link"]').first()

// Use nth() for lists
this.relatedProductCards.nth(0)

// Use filter() to narrow dynamic lists
page.locator('.s-item').filter({ hasText: 'wallet' })
```

### Wait Strategy (no `waitForTimeout`)
```
✅ waitForVisible()      — element becomes visible
✅ waitForAttached()     — element enters DOM
✅ waitForRequest()      — specific API call is made
✅ waitForResponse()     — specific API response received
✅ waitForTextChange()   — element text changes
✅ WaitHelper.retry()    — retry any async function
❌ page.waitForTimeout() — never use (masks real issues)
```

### Error Handling
- `isVisible()` — wraps in try/catch, returns boolean, never throws
- `BasePage` methods — all wait for element state before acting
- `JsonReader` — throws descriptive errors listing available files
- `BrowserManager` — checks `browser.isConnected()` before closing

---

## 16. Test Coverage Matrix

| TC ID    | Feature File         | Scenario                                    | Tags                   |
|----------|----------------------|---------------------------------------------|------------------------|
| TC-F01   | functional           | Related section is visible                  | @smoke @functional     |
| TC-F02   | functional           | Max 6 products displayed                    | @smoke @functional     |
| TC-F03   | functional           | Products belong to same category            | @functional            |
| TC-F04   | functional           | Prices within ±20% of main product          | @functional            |
| TC-F05   | functional           | See All button navigates correctly          | @functional            |
| TC-F06   | functional           | Like button toggles (logged in)             | @functional            |
| TC-F06b  | functional           | Like button prompts login (guest)           | @functional @negative  |
| TC-F07   | functional           | Add to Cart visible and enabled             | @functional            |
| TC-F08   | functional           | Add to Watchlist confirmation shown         | @functional            |
| TC-F09   | functional           | API failure — graceful degradation          | @functional @negative  |
| TC-F10   | functional           | Multi-product category data-driven          | @functional @data-driven |
| TC-U01   | ui                   | Cards show image, title, price              | @smoke @ui             |
| TC-U02   | ui                   | Long titles truncated with ellipsis         | @ui                    |
| TC-U03   | ui                   | No broken image icons (BUG-005)             | @ui @negative          |
| TC-U04   | ui                   | Add to Cart button correctly labelled       | @ui                    |
| TC-U05   | ui                   | Watchlist button toggles state              | @ui                    |
| TC-U06   | ui                   | Grid layout renders correctly               | @ui                    |
| TC-U07   | ui                   | Mobile viewport responsiveness              | @ui @mobile            |
| TC-A01   | api                  | Valid category returns products             | @smoke @api            |
| TC-A02   | api                  | Empty result handled gracefully             | @api @negative         |
| TC-A03   | api                  | Price filter enforced in response           | @api                   |
| TC-A04   | api                  | No auth token returns 401                  | @api @security         |
| TC-A05   | api                  | Invalid category ID returns 400            | @api @negative         |

**Total: 23 automated scenarios** directly mapped to manual test suite.

---

## 17. Troubleshooting

### Browser fails to launch
```bash
# Reinstall browsers with all system dependencies
npx playwright install --with-deps

# On Linux: ensure required libraries are present
sudo apt-get install libgbm-dev libasound2
```

### Tests timeout on slow networks
```env
# Increase timeout in .env.staging
TIMEOUT=60000
```

### Allure report is empty
```bash
# Check allure-results directory has files
ls reports/allure-results/

# Regenerate
npm run allure:generate
npm run allure:open
```

### Step definition not found error
```
Error: Multiple step definitions match step "..."
```
Check for duplicate step definitions across `step-definitions/*.js` files. Make step text more specific or use a different parameter pattern.

### Screenshots not appearing in report
- Ensure `ENABLE_SCREENSHOTS=true` in your `.env` file
- The `screenshots/failed/` directory must exist (created by the `mkdir` in folder setup)
- Allure attaches via `this.attach()` in the After hook — check `hooks/hooks.js` is required in `cucumber.js`

### Cannot find module errors
```bash
# Ensure you are in the automation-framework directory
cd automation-framework
npm ci
```

### Tests fail on CI but pass locally
- Check `HEADLESS=true` is set in CI
- Add `--with-deps` to `npx playwright install` in the CI script
- Verify all secrets/environment variables are configured in CI settings

---

## Quick Start Summary

```bash
# 1. Install
cd automation-framework && npm ci
npx playwright install --with-deps

# 2. Configure
cp config/.env.example config/.env.staging
# Edit config/.env.staging with your values

# 3. Smoke test
npm run test:smoke

# 4. Full regression
npm run test:regression

# 5. View report
npm run allure:serve
```

---

*Framework authored by: QA Lead Candidate*
*Platform: eBay · Feature: Related Best Seller Products*
*Version: 2.0 · March 2025*
