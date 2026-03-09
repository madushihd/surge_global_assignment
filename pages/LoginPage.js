

const BasePage = require("./BasePage");
const logger   = require("../utilities/logger");

class LoginPage extends BasePage {
  constructor(page) {
    super(page);

    this.emailInput    = page.locator('#userid, input[name="userid"]');
    this.continueBtn   = page.locator('#signin-continue-btn, button:has-text("Continue")');
    this.passwordInput = page.locator('#pass, input[name="pass"]');
    this.signInButton  = page.locator('#sgnBt, button[type="submit"]:has-text("Sign in")');
    this.errorMessage  = page.locator('#errMsg, .inline-message--negative');
    this.userAvatar    = page.locator('#gh-ug, [data-testid="user-nav"]');
  }

  //  Actions

  async navigateToLogin() {
    await this.navigate("/signin");
    await this.waitForVisible(this.emailInput);
  }

  async enterEmail(email) {
    await this.safeFill(this.emailInput, email, "Email field");
  }

  async clickContinue() {
    await this.safeClick(this.continueBtn, "Continue button");
    await this.waitForVisible(this.passwordInput, 10_000);
  }

  async enterPassword(password) {
    await this.safeFill(this.passwordInput, password, "Password field");
  }

  async clickSignIn() {
    await this.safeClick(this.signInButton, "Sign In button");
  }

  async login(email, password) {
    logger.info(`Logging in as: ${email}`);
    await this.navigateToLogin();
    await this.enterEmail(email);
    await this.clickContinue();
    await this.enterPassword(password);
    await this.clickSignIn();
    await this.waitForVisible(this.userAvatar, 15_000);
    logger.info("Login successful");
  }

  //  Assertions 

  async isLoggedIn() {
    return this.isVisible(this.userAvatar);
  }

  async getErrorMessage() {
    if (await this.isVisible(this.errorMessage)) {
      return this.getText(this.errorMessage);
    }
    return null;
  }
}

module.exports = LoginPage;
