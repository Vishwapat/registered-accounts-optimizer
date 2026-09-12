const { projectGrowth } = require('../src/engine/growthProjection');

describe('projectGrowth', () => {
  test('year 0 is just the starting balance', () => {
    const series = projectGrowth({ startingBalance: 1000, annualContribution: 0, annualReturnRate: 0.05, years: 3 });
    expect(series[0]).toEqual({ year: 0, balance: 1000 });
  });

  test('compounds contribution + return each year', () => {
    const series = projectGrowth({ startingBalance: 1000, annualContribution: 500, annualReturnRate: 0.1, years: 2 });
    // Year 1: (1000 + 500) * 1.1 = 1650
    expect(series[1].balance).toBeCloseTo(1650, 2);
    // Year 2: (1650 + 500) * 1.1 = 2365
    expect(series[2].balance).toBeCloseTo(2365, 2);
  });

  test('returns years + 1 data points', () => {
    const series = projectGrowth({ startingBalance: 0, annualContribution: 100, annualReturnRate: 0.05, years: 10 });
    expect(series).toHaveLength(11);
  });

  test('rejects a negative horizon', () => {
    expect(() => projectGrowth({ startingBalance: 0, annualContribution: 0, annualReturnRate: 0.05, years: -1 })).toThrow();
  });
});
