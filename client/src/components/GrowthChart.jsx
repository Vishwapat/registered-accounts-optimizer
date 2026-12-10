import { ComposedChart, Area, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const currency = (n) => n.toLocaleString('en-CA', { style: 'currency', currency: 'CAD', maximumFractionDigits: 0 });

// Recharts renders these as raw SVG presentation attributes, which don't resolve
// CSS custom properties, so they mirror the literal values in App.css.
const ACCENT = '#2b6e57';
const MUTED = '#5c6066';
const RULE = '#dfe3de';

export default function GrowthChart({ projection, monteCarlo }) {
  const data = projection.map((point, i) => {
    const sim = monteCarlo?.series[i];
    return {
      year: point.year,
      fixed: point.balance,
      median: sim?.p50,
      range: sim ? [sim.p10, sim.p90] : undefined,
    };
  });
  const summary = monteCarlo?.summary;

  return (
    <div className="growth-chart">
      <h2>Projected growth</h2>
      <p className="hint">
        The dashed line assumes a steady 6% every year. Real markets are bumpier, so the shaded band shows the
        middle 80% of {summary ? summary.simulations.toLocaleString('en-CA') : ''} simulated market paths.
      </p>
      <ResponsiveContainer width="100%" height={300}>
        <ComposedChart data={data} margin={{ top: 8, right: 16, bottom: 0, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={RULE} />
          <XAxis dataKey="year" tickFormatter={(y) => `Yr ${y}`} stroke={MUTED} fontSize={12} />
          <YAxis tickFormatter={(v) => currency(v)} stroke={MUTED} fontSize={12} width={84} />
          <Tooltip
            formatter={(v, name) => (Array.isArray(v) ? [`${currency(v[0])} to ${currency(v[1])}`, name] : [currency(v), name])}
            labelFormatter={(y) => `Year ${y}`}
          />
          <Legend />
          {monteCarlo && (
            <Area
              type="monotone"
              dataKey="range"
              name="Likely range (10th to 90th percentile)"
              stroke="none"
              fill={ACCENT}
              fillOpacity={0.18}
              isAnimationActive={false}
            />
          )}
          {monteCarlo && (
            <Line type="monotone" dataKey="median" name="Median outcome" stroke={ACCENT} strokeWidth={2} dot={false} isAnimationActive={false} />
          )}
          <Line
            type="monotone"
            dataKey="fixed"
            name="Steady 6% return"
            stroke={MUTED}
            strokeDasharray="5 4"
            strokeWidth={1.5}
            dot={false}
            isAnimationActive={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
      {summary && (
        <p className="mc-summary">
          After {data.length - 1} years you would have put in <strong>{currency(summary.totalContributed)}</strong>. In 8 of
          10 simulations the balance ends between <strong>{currency(summary.final.p10)}</strong> and{' '}
          <strong>{currency(summary.final.p90)}</strong>, with a median of <strong>{currency(summary.final.p50)}</strong>.
          It ended above what you contributed in <strong>{Math.round(summary.chanceOfGrowth * 100)}%</strong> of paths.
        </p>
      )}
    </div>
  );
}
