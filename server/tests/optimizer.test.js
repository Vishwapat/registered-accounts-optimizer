const { allocateSavings } = require('../src/engine/optimizer');

const baseInput = {
  grossIncome: 60000,
  province: 'ON',
  monthlySavingsAvailable: 500, // $6,000/yr
  currentTFSARoom: 20000,
  currentRRSPRoom: 20000,
  currentFHSARoomAvailable: 8000,
  isFirstTimeHomeBuyer: false,
  employerMatchRequiredContribution: 0,
};

describe('allocateSavings', () => {
  test('captures the employer RRSP match before anything else', () => {
    const result = allocateSavings({ ...baseInput, employerMatchRequiredContribution: 2000 });
    expect(result.allocations.employerMatchedRRSP).toBe(2000);
    expect(result.reasoning[0]).toMatch(/employer match/);
  });

  test('prioritizes FHSA for a first-time home buyer over RRSP/TFSA', () => {
    const result = allocateSavings({
      ...baseInput,
      isFirstTimeHomeBuyer: true,
      currentFHSARoomAvailable: 8000,
      monthlySavingsAvailable: 1000, // $12,000/yr — enough to fully fund the $8,000 FHSA room
    });
    expect(result.allocations.FHSA).toBe(8000);
  });

  test('does not touch FHSA when the user is not a first-time home buyer', () => {
    const result = allocateSavings({ ...baseInput, isFirstTimeHomeBuyer: false });
    expect(result.allocations.FHSA).toBe(0);
  });

  test('prioritizes RRSP over TFSA at a high marginal tax rate', () => {
    const result = allocateSavings({ ...baseInput, grossIncome: 250000, monthlySavingsAvailable: 1000 });
    expect(result.marginalTaxRate).toBeGreaterThanOrEqual(0.3);
    expect(result.allocations.RRSP).toBeGreaterThan(0);
    expect(result.allocations.RRSP).toBe(result.annualSavings);
    expect(result.allocations.TFSA).toBe(0);
  });

  test('prioritizes TFSA over RRSP at a low marginal tax rate', () => {
    const result = allocateSavings({ ...baseInput, grossIncome: 35000, monthlySavingsAvailable: 300 });
    expect(result.marginalTaxRate).toBeLessThan(0.3);
    expect(result.allocations.TFSA).toBeGreaterThan(0);
    expect(result.allocations.TFSA).toBe(result.annualSavings);
    expect(result.allocations.RRSP).toBe(0);
  });

  test('overflows to unregistered once all registered room is exhausted', () => {
    const result = allocateSavings({
      ...baseInput,
      currentTFSARoom: 1000,
      currentRRSPRoom: 1000,
      currentFHSARoomAvailable: 0,
      monthlySavingsAvailable: 1000, // $12,000/yr, far more than available room
    });
    const totalAllocated = Object.values(result.allocations).reduce((a, b) => a + b, 0);
    expect(totalAllocated).toBeCloseTo(result.annualSavings, 2);
    expect(result.allocations.unregistered).toBeGreaterThan(0);
  });

  test('never allocates more than the available annual savings', () => {
    const result = allocateSavings(baseInput);
    const totalAllocated = Object.values(result.allocations).reduce((a, b) => a + b, 0);
    expect(totalAllocated).toBeCloseTo(result.annualSavings, 2);
  });
});
