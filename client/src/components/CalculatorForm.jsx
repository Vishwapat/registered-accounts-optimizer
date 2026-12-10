import { useState } from 'react';

const initialForm = {
  grossIncome: 65000,
  province: 'ON',
  monthlySavingsAvailable: 500,
  currentTFSARoom: 15000,
  currentRRSPRoom: 12000,
  currentFHSARoomAvailable: 8000,
  isFirstTimeHomeBuyer: false,
  employerMatchRequiredContribution: 0,
};

export default function CalculatorForm({ onSubmit, loading }) {
  const [form, setForm] = useState(initialForm);

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    onSubmit(form);
  }

  return (
    <form className="calculator-form" onSubmit={handleSubmit}>
      <div className="field-grid">
        <label>
          Gross annual income
          <input type="number" min="0" value={form.grossIncome} onChange={(e) => update('grossIncome', Number(e.target.value))} required />
        </label>

        <label>
          Province
          <select value={form.province} onChange={(e) => update('province', e.target.value)}>
            <option value="ON">Ontario</option>
          </select>
        </label>

        <label>
          Monthly savings available
          <input type="number" min="0" value={form.monthlySavingsAvailable} onChange={(e) => update('monthlySavingsAvailable', Number(e.target.value))} required />
        </label>

        <label>
          Current TFSA room ($)
          <input type="number" min="0" value={form.currentTFSARoom} onChange={(e) => update('currentTFSARoom', Number(e.target.value))} required />
          <span className="hint">From your CRA My Account</span>
        </label>

        <label>
          Current RRSP room ($)
          <input type="number" min="0" value={form.currentRRSPRoom} onChange={(e) => update('currentRRSPRoom', Number(e.target.value))} required />
          <span className="hint">From your CRA My Account</span>
        </label>

        <label>
          Employer RRSP match needed to unlock ($/yr)
          <input type="number" min="0" value={form.employerMatchRequiredContribution} onChange={(e) => update('employerMatchRequiredContribution', Number(e.target.value))} />
          <span className="hint">0 if none</span>
        </label>
      </div>

      <label className="checkbox-row">
        <input type="checkbox" checked={form.isFirstTimeHomeBuyer} onChange={(e) => update('isFirstTimeHomeBuyer', e.target.checked)} />
        I'm a first-time home buyer
      </label>

      {form.isFirstTimeHomeBuyer && (
        <label>
          Current FHSA room available ($)
          <input type="number" min="0" value={form.currentFHSARoomAvailable} onChange={(e) => update('currentFHSARoomAvailable', Number(e.target.value))} />
        </label>
      )}

      <button type="submit" disabled={loading}>
        {loading ? 'Calculating...' : 'Calculate allocation'}
      </button>
    </form>
  );
}
