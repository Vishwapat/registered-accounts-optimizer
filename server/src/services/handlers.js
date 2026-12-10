/**
 * Request handlers shared by the Express server and the serverless demo.
 * Each takes a parsed JSON body and returns { status, body }, so the logic
 * lives in one place and can be tested without HTTP.
 */
const { allocateSavings } = require('../engine/optimizer');
const { projectGrowth } = require('../engine/growthProjection');
const { simulateGrowth } = require('../engine/monteCarlo');
const { insuranceNeeds } = require('../engine/insuranceNeeds');

const DEFAULT_RETURN_RATE = 0.06;
const DEFAULT_VOLATILITY = 0.15;
const DEFAULT_HORIZON_YEARS = 20;

function handleCalculate(body = {}) {
  const {
    grossIncome,
    province,
    monthlySavingsAvailable,
    currentTFSARoom,
    currentRRSPRoom,
    currentFHSARoomAvailable,
    isFirstTimeHomeBuyer,
    employerMatchRequiredContribution,
    annualReturnRate,
    volatility,
    horizonYears,
  } = body;

  if ([grossIncome, monthlySavingsAvailable, currentTFSARoom, currentRRSPRoom].some((v) => typeof v !== 'number')) {
    return {
      status: 400,
      body: { error: 'grossIncome, monthlySavingsAvailable, currentTFSARoom, and currentRRSPRoom must be numbers' },
    };
  }

  try {
    const allocation = allocateSavings({
      grossIncome,
      province: province || 'ON',
      monthlySavingsAvailable,
      currentTFSARoom,
      currentRRSPRoom,
      currentFHSARoomAvailable: currentFHSARoomAvailable || 0,
      isFirstTimeHomeBuyer: !!isFirstTimeHomeBuyer,
      employerMatchRequiredContribution: employerMatchRequiredContribution || 0,
    });

    const rate = typeof annualReturnRate === 'number' ? annualReturnRate : DEFAULT_RETURN_RATE;
    const vol = typeof volatility === 'number' ? volatility : DEFAULT_VOLATILITY;
    const years = typeof horizonYears === 'number' ? horizonYears : DEFAULT_HORIZON_YEARS;
    const totalAllocated =
      Object.values(allocation.allocations).reduce((a, b) => a + b, 0) - allocation.allocations.unregistered;

    const projection = projectGrowth({ startingBalance: 0, annualContribution: totalAllocated, annualReturnRate: rate, years });
    const monteCarlo =
      totalAllocated > 0
        ? simulateGrowth({ annualContribution: totalAllocated, years, meanReturn: rate, volatility: vol })
        : null;

    return { status: 200, body: { allocation, projection, monteCarlo } };
  } catch (err) {
    return { status: 400, body: { error: err.message } };
  }
}

function handleInsurance(body = {}) {
  try {
    return { status: 200, body: insuranceNeeds(body) };
  } catch (err) {
    return { status: 400, body: { error: err.message } };
  }
}

module.exports = { handleCalculate, handleInsurance };
