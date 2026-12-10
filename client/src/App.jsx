import { useEffect, useState } from 'react';
import CalculatorForm from './components/CalculatorForm';
import { initialForm } from './defaults';
import AllocationResults from './components/AllocationResults';
import GrowthChart from './components/GrowthChart';
import InsuranceCalculator from './components/InsuranceCalculator';
import { calculateAllocation } from './api';
import './App.css';

export default function App() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [tab, setTab] = useState('savings');

  // show a worked example on first load so visitors see results right away
  useEffect(() => {
    handleSubmit(initialForm);
  }, []);

  async function handleSubmit(input) {
    setLoading(true);
    setError(null);
    try {
      const data = await calculateAllocation(input);
      setResult(data);
    } catch (err) {
      setError(err.message);
      setResult(null);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="app-shell">
      <header>
        <h1>Registered Accounts Optimizer</h1>
        <p className="subtitle">
          Plan where your savings go across TFSA, RRSP and FHSA, see a realistic range of outcomes, and estimate how much life insurance a family needs.
        </p>
        <p className="disclaimer">
          Educational tool only, not financial advice. Verify contribution room in your CRA My Account and
          consult a licensed advisor before making decisions.
        </p>
      </header>

      <nav className="tabs" role="tablist" aria-label="Calculators">
        <button type="button" role="tab" aria-selected={tab === 'savings'} className={tab === 'savings' ? 'tab active' : 'tab'} onClick={() => setTab('savings')}>
          Savings plan
        </button>
        <button type="button" role="tab" aria-selected={tab === 'insurance'} className={tab === 'insurance' ? 'tab active' : 'tab'} onClick={() => setTab('insurance')}>
          Insurance needs
        </button>
      </nav>

      <main>
        {tab === 'savings' ? (
          <>
            <CalculatorForm onSubmit={handleSubmit} loading={loading} />

            {error && <p className="error">{error}</p>}

            {result && (
              <div className="results">
                <AllocationResults result={result} />
                <GrowthChart projection={result.projection} monteCarlo={result.monteCarlo} />
              </div>
            )}
          </>
        ) : (
          <InsuranceCalculator />
        )}
      </main>

      <footer className="site-footer">
        Built by <a href="https://vishwapat.vercel.app">Vishwa Patel</a>.{' '}
        <a href="https://github.com/Vishwapat/registered-accounts-optimizer">Source on GitHub</a>.
      </footer>
    </div>
  );
}
