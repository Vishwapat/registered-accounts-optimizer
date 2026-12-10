/**
 * Monte Carlo projection: instead of one fixed return, simulate many possible
 * market paths and report the spread of outcomes year by year.
 *
 * Each year's return is drawn from a lognormal distribution whose average
 * matches `meanReturn` and whose spread is set by `volatility`. A seed makes
 * every run reproducible, so the same inputs always give the same answer.
 */

const MAX_SIMULATIONS = 5000;
const MAX_YEARS = 60;

// small, fast, seedable PRNG (mulberry32); Math.random cannot be seeded
function createRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// standard normal draw via Box-Muller
function standardNormal(random) {
  let u = 0;
  while (u === 0) u = random();
  const v = random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

function percentile(sorted, p) {
  const index = (sorted.length - 1) * p;
  const low = Math.floor(index);
  const high = Math.ceil(index);
  return sorted[low] + (sorted[high] - sorted[low]) * (index - low);
}

function simulateGrowth({
  startingBalance = 0,
  annualContribution,
  years,
  meanReturn = 0.06,
  volatility = 0.15,
  simulations = 1000,
  seed = 2026,
}) {
  if (!Number.isFinite(annualContribution) || annualContribution < 0) {
    throw new Error('annualContribution must be a number >= 0');
  }
  if (!Number.isInteger(years) || years < 1 || years > MAX_YEARS) {
    throw new Error(`years must be a whole number from 1 to ${MAX_YEARS}`);
  }
  if (!Number.isInteger(simulations) || simulations < 10 || simulations > MAX_SIMULATIONS) {
    throw new Error(`simulations must be a whole number from 10 to ${MAX_SIMULATIONS}`);
  }
  if (volatility < 0 || volatility > 1) throw new Error('volatility must be between 0 and 1');
  if (meanReturn <= -1) throw new Error('meanReturn must be greater than -1');

  const random = createRandom(seed);
  // lognormal parameters chosen so the expected yearly growth factor is 1 + meanReturn
  const sigma = Math.sqrt(Math.log(1 + (volatility * volatility) / ((1 + meanReturn) ** 2)));
  const mu = Math.log(1 + meanReturn) - (sigma * sigma) / 2;

  // balances[year][path]
  const balances = Array.from({ length: years + 1 }, () => new Array(simulations));
  for (let path = 0; path < simulations; path++) {
    let balance = startingBalance;
    balances[0][path] = balance;
    for (let year = 1; year <= years; year++) {
      const growth = Math.exp(mu + sigma * standardNormal(random));
      balance = (balance + annualContribution) * growth;
      balances[year][path] = balance;
    }
  }

  const series = balances.map((values, year) => {
    const sorted = [...values].sort((a, b) => a - b);
    return {
      year,
      p10: round2(percentile(sorted, 0.1)),
      p50: round2(percentile(sorted, 0.5)),
      p90: round2(percentile(sorted, 0.9)),
    };
  });

  const finalValues = balances[years];
  const totalContributed = startingBalance + annualContribution * years;
  const endedAboveContributions = finalValues.filter((v) => v > totalContributed).length / simulations;

  return {
    series,
    summary: {
      simulations,
      totalContributed: round2(totalContributed),
      final: series[years],
      chanceOfGrowth: Math.round(endedAboveContributions * 1000) / 1000,
    },
    assumptions: { meanReturn, volatility, seed },
  };
}

function round2(value) {
  return Math.round(value * 100) / 100;
}

module.exports = { simulateGrowth, createRandom, MAX_SIMULATIONS, MAX_YEARS };
