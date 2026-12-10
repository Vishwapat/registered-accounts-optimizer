const { insuranceNeeds } = require('../src/engine/insuranceNeeds');

describe('insuranceNeeds (DIME)', () => {
  const family = {
    debts: 20000,
    annualIncome: 70000,
    yearsOfIncome: 10,
    mortgageBalance: 400000,
    children: 2,
    educationPerChild: 50000,
    existingCoverage: 100000,
    availableSavings: 20000,
  };

  test('adds debt, income, mortgage and education', () => {
    const result = insuranceNeeds(family);
    expect(result.breakdown).toEqual({ debt: 20000, income: 700000, mortgage: 400000, education: 100000 });
    expect(result.totalNeed).toBe(1220000);
  });

  test('subtracts existing coverage and savings', () => {
    const result = insuranceNeeds(family);
    expect(result.offsets).toBe(120000);
    expect(result.coverageGap).toBe(1100000);
  });

  test('never returns a negative gap', () => {
    const result = insuranceNeeds({ ...family, existingCoverage: 5000000 });
    expect(result.coverageGap).toBe(0);
  });

  test('missing fields count as zero', () => {
    expect(insuranceNeeds({ annualIncome: 50000, yearsOfIncome: 2 }).totalNeed).toBe(100000);
  });

  test('explains every part of the number', () => {
    expect(insuranceNeeds(family).reasoning).toHaveLength(5);
  });

  test('rejects bad input', () => {
    expect(() => insuranceNeeds({ ...family, debts: -1 })).toThrow();
    expect(() => insuranceNeeds({ ...family, children: 1.5 })).toThrow();
    expect(() => insuranceNeeds({ ...family, yearsOfIncome: 99 })).toThrow();
    expect(() => insuranceNeeds({ ...family, annualIncome: 'lots' })).toThrow();
  });
});
