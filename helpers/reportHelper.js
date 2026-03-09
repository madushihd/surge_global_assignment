

const { allureReporter } = require("allure-cucumberjs");

const Severity = {
  BLOCKER:  "blocker",
  CRITICAL: "critical",
  NORMAL:   "normal",
  MINOR:    "minor",
  TRIVIAL:  "trivial",
};

const ReportHelper = {
 
  linkTestCase(testCaseId, url = "") {
    try {
      allureReporter.addLabel("testId", testCaseId);
      if (url) {
        allureReporter.addLink(url, testCaseId, "test_case");
      }
    } catch {
      // Allure may not be initialised in all runs — fail silently
    }
  },

  setSeverity(severity) {
    try {
      allureReporter.addLabel("severity", severity);
    } catch { /* ignore */ }
  },

  setTestHierarchy(epic, feature, story = "") {
    try {
      allureReporter.addLabel("epic",    epic);
      allureReporter.addLabel("feature", feature);
      if (story) allureReporter.addLabel("story", story);
    } catch { /* ignore */ }
  },

  addNote(text) {
    try {
      allureReporter.addAttachment("Note", Buffer.from(text), "text/plain");
    } catch { /* ignore */ }
  },

  Severity,
};

module.exports = ReportHelper;
