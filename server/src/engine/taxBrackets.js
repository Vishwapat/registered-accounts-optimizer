const { FEDERAL_BRACKETS, PROVINCIAL_BRACKETS } = require('./constants');

/**
 * Marginal rate for a single bracket table: the rate applied to the next dollar earned.
 */
function marginalRateForBrackets(income, brackets) {
  for (const bracket of brackets) {
    if (income <= bracket.upTo) return bracket.rate;
  }
  return brackets[brackets.length - 1].rate;
}

/**
 * Total tax owed under a single bracket table (sum of each slice taxed at its own rate).
 */
function taxOwedForBrackets(income, brackets) {
  let tax = 0;
  let lowerBound = 0;
  for (const bracket of brackets) {
    if (income <= lowerBound) break;
    const taxableInSlice = Math.min(income, bracket.upTo) - lowerBound;
    tax += taxableInSlice * bracket.rate;
    lowerBound = bracket.upTo;
  }
  return tax;
}

function marginalTaxRate(income, province) {
  const provincial = PROVINCIAL_BRACKETS[province];
  if (!provincial) {
    throw new Error(`No provincial bracket data for "${province}"`);
  }
  return marginalRateForBrackets(income, FEDERAL_BRACKETS) + marginalRateForBrackets(income, provincial);
}

function totalTaxOwed(income, province) {
  const provincial = PROVINCIAL_BRACKETS[province];
  if (!provincial) {
    throw new Error(`No provincial bracket data for "${province}"`);
  }
  return taxOwedForBrackets(income, FEDERAL_BRACKETS) + taxOwedForBrackets(income, provincial);
}

module.exports = { marginalTaxRate, totalTaxOwed };
