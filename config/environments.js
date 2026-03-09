

require("dotenv").config({
  path: `${__dirname}/.env.${process.env.ENV || "staging"}`,
});

const environments = {
  staging: {
    baseURL:        "https://www.ebay.com",
    apiBaseURL:     "https://api.ebay.com",
    searchEndpoint: "/buy/browse/v1/item_summary/search",
    itemEndpoint:   "/buy/browse/v1/item",
  },
  production: {
    baseURL:        "https://www.ebay.com",
    apiBaseURL:     "https://api.ebay.com",
    searchEndpoint: "/buy/browse/v1/item_summary/search",
    itemEndpoint:   "/buy/browse/v1/item",
  },
};

const env = process.env.ENV || "staging";
const envConfig = environments[env];

if (!envConfig) {
  throw new Error(`Unknown environment: "${env}". Valid options: ${Object.keys(environments).join(", ")}`);
}

module.exports = {
  // Core URLs
  baseURL:        process.env.BASE_URL    || envConfig.baseURL,
  apiBaseURL:     process.env.API_BASE_URL || envConfig.apiBaseURL,
  searchEndpoint: envConfig.searchEndpoint,
  itemEndpoint:   envConfig.itemEndpoint,

  // Browser settings
  browser:   process.env.BROWSER   || "chromium",
  headless:  process.env.HEADLESS  !== "false",
  timeout:   parseInt(process.env.TIMEOUT  || "30000", 10),
  retry:     parseInt(process.env.RETRY    || "1",     10),

  // Auth
  credentials: {
    email:    process.env.TEST_USER_EMAIL    || "",
    password: process.env.TEST_USER_PASSWORD || "",
  },

  // API keys
  api: {
    appId:  process.env.EBAY_APP_ID  || "",
    certId: process.env.EBAY_CERT_ID || "",
  },

  // Feature flags
  enableScreenshots:     process.env.ENABLE_SCREENSHOTS     !== "false",
  enableVideoRecording:  process.env.ENABLE_VIDEO_RECORDING === "true",
  enableTrace:           process.env.ENABLE_TRACE           !== "false",

  // Active environment label (for logging / reporting)
  env,
};
