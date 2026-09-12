const express = require('express');
const { allocateSavings } = require('../engine/optimizer');
const { projectGrowth } = require('../engine/growthProjection');

const router = express.Router();

const DEFAULT_RETURN_RATE = 0.06;
const DEFAULT_HORIZON_YEARS = 20;

router.post('/', (req, res) => {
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
    horizonYears,
  } = req.body;

  if ([grossIncome, monthlySavingsAvailable, currentTFSARoom, currentRRSPRoom].some((v) => typeof v !== 'number')) {
    return res.status(400).json({ error: 'grossIncome, monthlySavingsAvailable, currentTFSARoom, and currentRRSPRoom must be numbers' });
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
    const years = typeof horizonYears === 'number' ? horizonYears : DEFAULT_HORIZON_YEARS;
    const totalAllocated = Object.values(allocation.allocations).reduce((a, b) => a + b, 0) - allocation.allocations.unregistered;

    const projection = projectGrowth({
      startingBalance: 0,
      annualContribution: totalAllocated,
      annualReturnRate: rate,
      years,
    });

    res.json({ allocation, projection });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
