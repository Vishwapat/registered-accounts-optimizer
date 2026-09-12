// Registered-account limits and tax brackets.
// Sourced from publicly available CRA / Ontario Ministry of Finance figures.
// These change every year (TFSA/RRSP are indexed to inflation; FHSA is fixed by legislation).
// LAST VERIFIED: figures reflect the 2025 tax year. Confirm current-year numbers
// (canada.ca or a CRA My Account lookup) before relying on this for a real decision.

const TFSA = {
  // Annual dollar limit for the current contribution year.
  annualLimit: 7000,
};

const RRSP = {
  // Contribution limit is 18% of prior year's earned income, capped at this dollar max.
  dollarCap: 32490,
  earnedIncomeRate: 0.18,
};

const FHSA = {
  // Fixed by legislation since the account's 2023 introduction (not inflation-indexed).
  annualLimit: 8000,
  lifetimeLimit: 40000,
  // Unused annual room carries forward, but only one year's worth.
  maxCarryforward: 8000,
  // Account must be closed/converted within this many years of opening (or by age 71).
  maxParticipationYears: 15,
};

// Federal marginal tax brackets, 2025 tax year (approximate, indexed annually).
const FEDERAL_BRACKETS = [
  { upTo: 57375, rate: 0.145 },
  { upTo: 114750, rate: 0.205 },
  { upTo: 177882, rate: 0.26 },
  { upTo: 253414, rate: 0.29 },
  { upTo: Infinity, rate: 0.33 },
];

// Provincial marginal tax brackets, 2025 tax year, Ontario only (approximate).
// Extend this map with other provinces before using the tool outside Ontario.
const PROVINCIAL_BRACKETS = {
  ON: [
    { upTo: 52886, rate: 0.0505 },
    { upTo: 105775, rate: 0.0915 },
    { upTo: 150000, rate: 0.1116 },
    { upTo: 220000, rate: 0.1216 },
    { upTo: Infinity, rate: 0.1316 },
  ],
};

module.exports = { TFSA, RRSP, FHSA, FEDERAL_BRACKETS, PROVINCIAL_BRACKETS };
