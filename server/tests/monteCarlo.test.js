const { simulateGrowth, createRandom } = require('../src/engine/monteCarlo');

const base = { annualContribution: 6000, years: 20, simulations: 2000 };

describe('simulateGrowth', () => {
  test('same seed gives the same result', () => {
    expect(simulateGrowth(base)).toEqual(simulateGrowth(base));
  });

  test('different seeds give different paths', () => {
    const a = simulateGrowth({ ...base, seed: 1 }).summary.final.p50;
    const b = simulateGrowth({ ...base, seed: 2 }).summary.final.p50;
    expect(a).not.toEqual(b);
  });

  test('percentiles are ordered every year', () => {
    for (const point of simulateGrowth(base).series) {
      expect(point.p10).toBeLessThanOrEqual(point.p50);
      expect(point.p50).toBeLessThanOrEqual(point.p90);
    }
  });

  test('zero volatility matches the fixed return projection', () => {
    const { series } = simulateGrowth({ annualContribution: 1000, years: 2, volatility: 0, meanReturn: 0.1, simulations: 10 });
    // (1000 * 1.1 + 1000) * 1.1 = 2310
    expect(series[2].p10).toBeCloseTo(2310, 2);
    expect(series[2].p90).toBeCloseTo(2310, 2);
  });

  test('median growth lands near the expected average', () => {
    // average of many lognormal draws should sit close to 1 + meanReturn
    const { series } = simulateGrowth({ annualContribution: 0, startingBalance: 1000, years: 1, simulations: 5000, meanReturn: 0.06, volatility: 0.15 });
    expect(series[1].p50).toBeGreaterThan(1000);
    expect(series[1].p50).toBeLessThan(1100);
  });

  test('wider volatility widens the range', () => {
    const narrow = simulateGrowth({ ...base, volatility: 0.05 }).summary.final;
    const wide = simulateGrowth({ ...base, volatility: 0.25 }).summary.final;
    expect(wide.p90 - wide.p10).toBeGreaterThan(narrow.p90 - narrow.p10);
  });

  test('rejects out of range inputs', () => {
    expect(() => simulateGrowth({ ...base, years: 0 })).toThrow();
    expect(() => simulateGrowth({ ...base, simulations: 999999 })).toThrow();
    expect(() => simulateGrowth({ ...base, annualContribution: -1 })).toThrow();
  });

  test('random generator stays in [0, 1)', () => {
    const random = createRandom(7);
    for (let i = 0; i < 1000; i++) {
      const x = random();
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThan(1);
    }
  });
});
