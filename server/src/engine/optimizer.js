const { marginalTaxRate } = require('./taxBrackets');

// whole dollars with thousands separators
const money = (n) => `$${Math.round(n).toLocaleString('en-CA')}`;

// Combined federal + provincial marginal rate above which prioritizing the RRSP
// deduction now is assumed to outweigh TFSA flexibility. A simplified heuristic,
// not a substitute for a full retirement-income projection.
const HIGH_BRACKET_THRESHOLD = 0.3;

/**
 * Allocates a pool of annual savings across employer-matched RRSP, FHSA, RRSP,
 * and TFSA, in the order a Canadian advisor would typically recommend, then
 * whatever's left over goes to unregistered savings.
 *
 * All room inputs are the amount currently available *today* (e.g. from a CRA
 * My Account lookup) — this function does not attempt to reconstruct historical
 * contribution room.
 */
function allocateSavings({
  grossIncome,
  province,
  monthlySavingsAvailable,
  currentTFSARoom,
  currentRRSPRoom,
  currentFHSARoomAvailable = 0,
  isFirstTimeHomeBuyer = false,
  employerMatchRequiredContribution = 0,
}) {
  const annualSavings = monthlySavingsAvailable * 12;
  let remaining = annualSavings;
  let tfsaRoom = currentTFSARoom;
  let rrspRoom = currentRRSPRoom;
  let fhsaRoom = isFirstTimeHomeBuyer ? currentFHSARoomAvailable : 0;

  const allocations = { employerMatchedRRSP: 0, FHSA: 0, RRSP: 0, TFSA: 0, unregistered: 0 };
  const reasoning = [];

  // Step 1: employer RRSP match — a guaranteed return, always captured first.
  if (employerMatchRequiredContribution > 0 && rrspRoom > 0) {
    const amount = Math.min(remaining, employerMatchRequiredContribution, rrspRoom);
    allocations.employerMatchedRRSP += amount;
    remaining -= amount;
    rrspRoom -= amount;
    if (amount > 0) {
      reasoning.push(`Contributed ${money(amount)} to RRSP first to capture the full employer match for a guaranteed return no other account offers.`);
    }
  }

  // Step 2: FHSA — deductible going in, tax-free coming out for a first home. Best of both accounts.
  if (fhsaRoom > 0 && remaining > 0) {
    const amount = Math.min(remaining, fhsaRoom);
    allocations.FHSA += amount;
    remaining -= amount;
    fhsaRoom -= amount;
    if (amount > 0) {
      reasoning.push(`Contributed ${money(amount)} to the FHSA: as a first-time buyer this is deductible now and tax-free on withdrawal for a home purchase.`);
    }
  }

  // Step 3: RRSP vs. TFSA, ordered by which is worth more at this income level.
  const rate = marginalTaxRate(grossIncome, province);
  const prioritizeRRSP = rate >= HIGH_BRACKET_THRESHOLD;

  const fillRRSP = () => {
    if (remaining <= 0 || rrspRoom <= 0) return;
    const amount = Math.min(remaining, rrspRoom);
    allocations.RRSP += amount;
    remaining -= amount;
    rrspRoom -= amount;
    if (amount > 0) {
      reasoning.push(`Contributed ${money(amount)} to RRSP: at a ${(rate * 100).toFixed(1)}% marginal rate, the deduction is worth more now.`);
    }
  };
  const fillTFSA = () => {
    if (remaining <= 0 || tfsaRoom <= 0) return;
    const amount = Math.min(remaining, tfsaRoom);
    allocations.TFSA += amount;
    remaining -= amount;
    tfsaRoom -= amount;
    if (amount > 0) {
      reasoning.push(`Contributed ${money(amount)} to TFSA${prioritizeRRSP ? ' with the remaining savings' : `: at a ${(rate * 100).toFixed(1)}% marginal rate, TFSA flexibility is prioritized over the smaller RRSP deduction`}.`);
    }
  };

  if (prioritizeRRSP) {
    fillRRSP();
    fillTFSA();
  } else {
    fillTFSA();
    fillRRSP();
  }

  // Step 4: anything left over with no registered room remaining.
  if (remaining > 0) {
    allocations.unregistered += remaining;
    reasoning.push(`${money(remaining)} has no registered room left this year and would go to unregistered savings/investments.`);
    remaining = 0;
  }

  return {
    annualSavings,
    marginalTaxRate: rate,
    allocations,
    remainingRoom: { TFSA: tfsaRoom, RRSP: rrspRoom, FHSA: fhsaRoom },
    reasoning,
  };
}

module.exports = { allocateSavings, HIGH_BRACKET_THRESHOLD };
