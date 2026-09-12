import { useState } from 'react';
import CalculatorForm from './components/CalculatorForm';
import AllocationResults from './components/AllocationResults';
import GrowthChart from './components/GrowthChart';
import { calculateAllocation } from './api';
import './App.css';

export default function App() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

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
          A savings allocator for TFSA, RRSP, and FHSA contributions based on your income and goals.
        </p>
        <p className="disclaimer">
          Educational tool only — not financial advice. Verify contribution room in your CRA My Account and
          consult a licensed advisor before making decisions.
        </p>
      </header>

      <main>
        <CalculatorForm onSubmit={handleSubmit} loading={loading} />

        {error && <p className="error">{error}</p>}

        {result && (
          <div className="results">
            <AllocationResults result={result} />
            <GrowthChart projection={result.projection} />
          </div>
        )}
      </main>
    </div>
  );
}
