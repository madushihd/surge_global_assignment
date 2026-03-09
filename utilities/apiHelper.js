

const config = require("../config/environments");
const logger = require("./logger");

class ApiHelper {
  constructor(request) {
    this.request     = request;
    this.baseURL     = config.apiBaseURL;
    this.defaultHeaders = {
      "Content-Type":  "application/json",
      "Accept":        "application/json",
    };
  }
  buildHeaders(token = null) {
    const headers = { ...this.defaultHeaders };
    if (token) {
      headers["Authorization"] = token.startsWith("Bearer ") ? token : `Bearer ${token}`;
    }
    return headers;
  }

  async get(endpoint, params = {}, token = null) {
    const url     = `${this.baseURL}${endpoint}`;
    const headers = this.buildHeaders(token);

    logger.info(`API GET → ${url} | params: ${JSON.stringify(params)}`);

    const response = await this.request.get(url, { headers, params });

    logger.info(`API Response ← ${response.status()} ${response.statusText()}`);
    return response;
  }

  // Send a POST request.

  async post(endpoint, body = {}, token = null) {
    const url     = `${this.baseURL}${endpoint}`;
    const headers = this.buildHeaders(token);

    logger.info(`API POST → ${url}`);
    const response = await this.request.post(url, { headers, data: body });
    logger.info(`API Response ← ${response.status()} ${response.statusText()}`);
    return response;
  }

  async parseJSON(response) {
    try {
      return await response.json();
    } catch (err) {
      const text = await response.text().catch(() => "<unreadable>");
      throw new Error(`Failed to parse API response as JSON. Body: ${text.substring(0, 300)}`);
    }
  }

  extractPrices(body) {
    const items = body.itemSummaries || [];
    return items
      .map((item) => parseFloat(item.price?.value || "0"))
      .filter((p) => p > 0);
  }
}

module.exports = ApiHelper;
