

const reporter = require("cucumber-html-reporter");
const path     = require("path");

const options = {
  theme:         "bootstrap",
  jsonFile:      path.resolve(__dirname, "cucumber-report/cucumber-report.json"),
  output:        path.resolve(__dirname, "cucumber-report/cucumber-report.html"),
  reportSuiteAsScenarios: true,
  scenarioTimestamp:      true,
  launchReport:           false,   // Set true to auto-open in browser
  ignoreBadJsonData:      true,

  metadata: {
    "App Version":   "2.0",
    "Test Environment": process.env.ENV || "staging",
    "Browser":       process.env.BROWSER || "chromium",
    "Platform":      process.platform,
    "Executed":      new Date().toLocaleString(),
    "Reporter":      "QA Lead Candidate",
    "Feature":       "Related Best Seller Products — eBay",
  },

  brandTitle: "eBay QA Automation Report",
  name:       "Related Best Seller Products — Automation Results",
};

reporter.generate(options);
console.log("Cucumber HTML report generated:", options.output);
