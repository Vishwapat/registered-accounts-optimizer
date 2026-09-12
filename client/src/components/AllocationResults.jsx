const LABELS = {
  employerMatchedRRSP: 'Employer-matched RRSP',
  FHSA: 'FHSA',
  RRSP: 'RRSP',
  TFSA: 'TFSA',
  unregistered: 'Unregistered',
};

const currency = (n) => n.toLocaleString('en-CA', { style: 'currency', currency: 'CAD', maximumFractionDigits: 0 });

export default function AllocationResults({ result }) {
  const { allocation } = result;
  const entries = Object.entries(allocation.allocations).filter(([, amount]) => amount > 0);

  return (
    <div className="allocation-results">
      <h2>Recommended allocation</h2>
      <p className="marginal-rate">
        Your estimated marginal tax rate: <strong>{(allocation.marginalTaxRate * 100).toFixed(1)}%</strong>
      </p>

      <ul className="allocation-bars">
        {entries.map(([key, amount]) => (
          <li key={key}>
            <div className="allocation-bar-row">
              <span>{LABELS[key]}</span>
              <span>{currency(amount)}</span>
            </div>
            <div className="allocation-bar-track">
              <div
                className={`allocation-bar-fill fill-${key}`}
                style={{ width: `${(amount / allocation.annualSavings) * 100}%` }}
              />
            </div>
          </li>
        ))}
      </ul>

      <h3>Why</h3>
      <ol className="reasoning-list">
        {allocation.reasoning.map((line, i) => (
          <li key={i}>{line}</li>
        ))}
      </ol>
    </div>
  );
}
