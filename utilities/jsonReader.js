

const fs   = require("fs");
const path = require("path");

const DATA_DIR = path.resolve(__dirname, "../test-data");
const cache    = {};   // In-memory cache: filename → parsed JSON

const JsonReader = {
  load(filename) {
    if (cache[filename]) {
      return cache[filename];
    }

    const filePath = path.join(DATA_DIR, filename);

    if (!fs.existsSync(filePath)) {
      throw new Error(
        `[JsonReader] Test data file not found: "${filePath}"\n` +
        `Available files: ${fs.readdirSync(DATA_DIR).join(", ")}`
      );
    }

    try {
      const raw        = fs.readFileSync(filePath, "utf-8");
      const parsed     = JSON.parse(raw);
      cache[filename]  = parsed;
      return parsed;
    } catch (err) {
      throw new Error(`[JsonReader] Failed to parse "${filename}": ${err.message}`);
    }
  },

  get(filename, keyPath) {
    const data = this.load(filename);
    const keys = keyPath.split(".");

    let current = data;
    for (const key of keys) {
      if (current === undefined || current === null) {
        throw new Error(
          `[JsonReader] Key path "${keyPath}" not found in "${filename}" ` +
          `(failed at segment "${key}")`
        );
      }
      current = current[key];
    }

    return current;
  },
  getProductData(productType) {
    const keyMap = {
      wallet: "walletProduct",
      phone:  "phoneProduct",
      watch:  "watchProduct",
    };
    const key = keyMap[productType.toLowerCase()];
    if (!key) {
      throw new Error(`[JsonReader] Unknown product type: "${productType}". Valid: ${Object.keys(keyMap).join(", ")}`);
    }
    return this.get("products.json", key);
  },

  getUserData(userType) {
    return this.get("users.json", userType);
  },

  clearCache() {
    Object.keys(cache).forEach((key) => delete cache[key]);
  },
};

module.exports = JsonReader;
