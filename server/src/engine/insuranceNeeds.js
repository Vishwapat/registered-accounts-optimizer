/**
 * Life insurance needs estimate using the DIME method, a common starting point
 * in needs-based selling: Debt, Income replacement, Mortgage, Education.
 * Existing coverage and savings that would be available are subtracted.
 *
 * This is an estimate for education, not a recommendation. A full needs
 * analysis also looks at final expenses, taxes, inflation and goals.
 */

const FIELDS = [
  'debts',
  'annualIncome',
  'yearsOfIncome',
  'mortgageBalance',
  'children',
  'educationPerChild',
  'existingCoverage',
  'availableSavings',
];

function insuranceNeeds(input) {
  const values = {};
  for (const field of FIELDS) {
    const value = input[field] ?? 0;
    if (!Number.isFinite(value) || value < 0) {
      throw new Error(`${field} must be a number >= 0`);
    }
    values[field] = value;
  }
  if (values.yearsOfIncome > 40) throw new Error('yearsOfIncome must be 40 or less');
  if (!Number.isInteger(values.children)) throw new Error('children must be a whole number');

  const breakdown = {
    debt: values.debts,
    income: values.annualIncome * values.yearsOfIncome,
    mortgage: values.mortgageBalance,
    education: values.children * values.educationPerChild,
  };
  const totalNeed = breakdown.debt + breakdown.income + breakdown.mortgage + breakdown.education;
  const offsets = values.existingCoverage + values.availableSavings;
  const coverageGap = Math.max(totalNeed - offsets, 0);

  const reasoning = [
    `Debt: $${fmt(breakdown.debt)} so loans and credit cards are paid off, not passed on.`,
    `Income: $${fmt(values.annualIncome)} a year for ${values.yearsOfIncome} years, $${fmt(breakdown.income)} in total, so the family keeps its standard of living.`,
    `Mortgage: $${fmt(breakdown.mortgage)} so the home is paid off.`,
    `Education: ${values.children} ${values.children === 1 ? 'child' : 'children'} at $${fmt(values.educationPerChild)} each, $${fmt(breakdown.education)} in total.`,
    offsets > 0
      ? `Minus $${fmt(offsets)} already covered by existing insurance and savings.`
      : 'No existing coverage or savings were subtracted.',
  ];

  return { breakdown, totalNeed, offsets, coverageGap, reasoning };
}

function fmt(n) {
  return Math.round(n).toLocaleString('en-CA');
}

module.exports = { insuranceNeeds };
