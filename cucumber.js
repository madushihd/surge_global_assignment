

const common = [
  // Feature files
  "features/**/*.feature",

  // Step definitions & hooks
  "--require-module @babel/register",
  "--require hooks/hooks.js",
  "--require step-definitions/**/*.js",

  // Formatters
  "--format progress-bar",
  "--format json:reports/cucumber-report/cucumber-report.json",
  "--format @cucumber/html-formatter:reports/cucumber-report/cucumber-report.html",
  "--format allure-cucumberjs/reporter:reports/allure-results",

  // Execution options
  "--parallel 2",
  "--retry 1",
  "--retry-tag-filter @flaky",
  "--exit",
].join(" ");

// Named profiles for targeted test execution
module.exports = {
  default:    `${common}`,
  smoke:      `${common} --tags @smoke`,
  regression: `${common} --tags @regression`,
  functional: `${common} --tags @functional`,
  ui:         `${common} --tags @ui`,
  api:        `${common} --tags @api`,
  ci:         `${common} --tags "not @wip" --parallel 4`,
};
