import { useState } from 'react';
import { calculateInsuranceNeeds } from '../api';

const currency = (n) => n.toLocaleString('en-CA', { style: 'currency', currency: 'CAD', maximumFractionDigits: 0 });

const initialForm = {
  debts: 15000,
  annualIncome: 65000,
  yearsOfIncome: 10,
  mortgageBalance: 350000,
  children: 2,
  educationPerChild: 40000,
  existingCoverage: 50000,
  availableSavings: 10000,
};

const FIELDS = [
  ['debts', 'Debts other than the mortgage ($)', 'Car loans, credit cards, lines of credit'],
  ['annualIncome', 'Annual income to replace ($)'],
  ['yearsOfIncome', 'Years of income to replace', 'Often until the youngest child is independent'],
  ['mortgageBalance', 'Mortgage balance ($)'],
  ['children', 'Number of children'],
  ['educationPerChild', 'Education fund per child ($)'],
  ['existingCoverage', 'Existing life insurance ($)', 'Group plan at work plus any personal policy'],
  ['availableSavings', 'Savings the family could use ($)'],
];

const PARTS = [
  ['debt', 'Debt'],
  ['income', 'Income'],
  ['mortgage', 'Mortgage'],
  ['education', 'Education'],
];

export default function InsuranceCalculator() {
  const [form, setForm] = useState(initialForm);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      setResult(await calculateInsuranceNeeds(form));
    } catch (err) {
      setError(err.message);
      setResult(null);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <form className="calculator-form" onSubmit={handleSubmit}>
        <p className="hint">
          The DIME method adds up what a family would need if the income earner passed away: Debt, Income, Mortgage and
          Education, minus coverage and savings already in place.
        </p>
        <div className="field-grid">
          {FIELDS.map(([key, label, hint]) => (
            <label key={key}>
              {label}
              <input
                type="number"
                min="0"
                step={key === 'children' ? 1 : 'any'}
                value={form[key]}
                onChange={(e) => setForm((prev) => ({ ...prev, [key]: Number(e.target.value) }))}
                required
              />
              {hint && <span className="hint">{hint}</span>}
            </label>
          ))}
        </div>
        <button type="submit" disabled={loading}>
          {loading ? 'Calculating...' : 'Estimate coverage'}
        </button>
      </form>

      {error && <p className="error">{error}</p>}

      {result && (
        <div className="results">
          <div className="allocation-results">
            <h2>Estimated coverage gap</h2>
            <p className="big-number">{currency(result.coverageGap)}</p>
            <p className="marginal-rate">
              Total need {currency(result.totalNeed)}, minus {currency(result.offsets)} already in place.
            </p>
            <ul className="allocation-bars">
              {PARTS.filter(([key]) => result.breakdown[key] > 0).map(([key, label]) => (
                <li key={key}>
                  <div className="allocation-bar-row">
                    <span>{label}</span>
                    <span>{currency(result.breakdown[key])}</span>
                  </div>
                  <div className="allocation-bar-track">
                    <div className="allocation-bar-fill" style={{ width: `${(result.breakdown[key] / result.totalNeed) * 100}%` }} />
                  </div>
                </li>
              ))}
            </ul>
            <h3>How it adds up</h3>
            <ol className="reasoning-list">
              {result.reasoning.map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ol>
          </div>
        </div>
      )}
    </>
  );
}
