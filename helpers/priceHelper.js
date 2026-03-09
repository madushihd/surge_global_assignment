

const PriceHelper = {
  parse(priceString) {
    if (typeof priceString === "number") return priceString;
    const cleaned = String(priceString).replace(/[^0-9.]/g, "");
    const parsed  = parseFloat(cleaned);
    if (isNaN(parsed)) throw new Error(`Cannot parse price: "${priceString}"`);
    return parsed;
  },

  isWithinTolerance(referencePrice, targetPrice, tolerancePercent = 20) {
    const lower   = referencePrice * (1 - tolerancePercent / 100);
    const upper   = referencePrice * (1 + tolerancePercent / 100);
    const inRange = targetPrice >= lower && targetPrice <= upper;
    return { inRange, lower: +lower.toFixed(2), upper: +upper.toFixed(2) };
  },

  validateAll(referencePrice, prices, tolerancePercent = 20) {
    const violations = [];
    for (const price of prices) {
      const { inRange, lower, upper } = this.isWithinTolerance(referencePrice, price, tolerancePercent);
      if (!inRange) {
        violations.push({ price, lower, upper });
      }
    }
    return { valid: violations.length === 0, violations };
  },
  
  format(value) {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);
  },
};

module.exports = PriceHelper;
