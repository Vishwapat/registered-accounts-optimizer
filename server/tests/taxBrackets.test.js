const { marginalTaxRate, totalTaxOwed } = require('../src/engine/taxBrackets');

describe('marginalTaxRate', () => {
  test('returns the lowest combined bracket rate for a low income', () => {
    const rate = marginalTaxRate(30000, 'ON');
    expect(rate).toBeCloseTo(0.145 + 0.0505, 5);
  });

  test('returns a higher rate as income crosses into a higher bracket', () => {
    const low = marginalTaxRate(50000, 'ON');
    const high = marginalTaxRate(200000, 'ON');
    expect(high).toBeGreaterThan(low);
  });

  test('throws for an unsupported province', () => {
    expect(() => marginalTaxRate(50000, 'BC')).toThrow();
  });
});

describe('totalTaxOwed', () => {
  test('taxes each slice of income at its own bracket rate, not the marginal rate on everything', () => {
    // Income sitting exactly on the first federal+provincial bracket boundary ($52,886)
    // should owe less than treating the whole amount at the second bracket's rate.
    const income = 60000;
    const owed = totalTaxOwed(income, 'ON');
    const naiveFlatTax = income * marginalTaxRate(income, 'ON');
    expect(owed).toBeLessThan(naiveFlatTax);
  });

  test('owes zero tax on zero income', () => {
    expect(totalTaxOwed(0, 'ON')).toBe(0);
  });
});
