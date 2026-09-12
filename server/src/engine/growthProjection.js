/**
 * Projects year-by-year account balance assuming a fixed annual contribution
 * (made at the start of each year) and a fixed annual return rate, compounded yearly.
 *
 * Returns an array of { year, balance }, year 0 being the starting point, so it can
 * be handed straight to a charting library.
 */
function projectGrowth({ startingBalance, annualContribution, annualReturnRate, years }) {
  if (years < 0) throw new Error('years must be >= 0');

  const series = [{ year: 0, balance: round2(startingBalance) }];
  let balance = startingBalance;

  for (let year = 1; year <= years; year++) {
    balance = (balance + annualContribution) * (1 + annualReturnRate);
    series.push({ year, balance: round2(balance) });
  }

  return series;
}

function round2(value) {
  return Math.round(value * 100) / 100;
}

module.exports = { projectGrowth };
