import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const currency = (n) => n.toLocaleString('en-CA', { style: 'currency', currency: 'CAD', maximumFractionDigits: 0 });

// Recharts renders these as raw SVG presentation attributes, which don't resolve
// CSS custom properties the way a `style` prop would — so these mirror the
// literal values of --accent / --muted / --rule from App.css rather than referencing them.
const ACCENT = '#2b6e57';
const MUTED = '#5c6066';
const RULE = '#dfe3de';

export default function GrowthChart({ projection }) {
  return (
    <div className="growth-chart">
      <h2>Projected growth</h2>
      <p className="hint">Assumes contributions continue at this year's rate and a 6% average annual return.</p>
      <ResponsiveContainer width="100%" height={280}>
        <AreaChart data={projection} margin={{ top: 8, right: 16, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id="balanceFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={ACCENT} stopOpacity={0.35} />
              <stop offset="100%" stopColor={ACCENT} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke={RULE} />
          <XAxis dataKey="year" tickFormatter={(y) => `Yr ${y}`} stroke={MUTED} fontSize={12} />
          <YAxis tickFormatter={(v) => currency(v)} stroke={MUTED} fontSize={12} width={80} />
          <Tooltip formatter={(v) => currency(v)} labelFormatter={(y) => `Year ${y}`} />
          <Area type="monotone" dataKey="balance" stroke={ACCENT} fill="url(#balanceFill)" strokeWidth={2} isAnimationActive={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
