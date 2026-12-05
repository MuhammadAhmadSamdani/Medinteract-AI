import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from 'recharts'
import { severityColor } from '../../utils/severity'

const tooltipStyle = {
  background: 'var(--app-surface)',
  border: '1px solid var(--app-border)',
  borderRadius: 10,
  fontSize: 12,
  color: 'var(--app-text)',
}

/** Severity distribution across all checked medicine pairs. */
export function SeverityChart({ summary, height = 200 }) {
  const data = [
    { key: 'high', name: 'High', value: summary.high },
    { key: 'moderate', name: 'Moderate', value: summary.moderate },
    { key: 'low', name: 'Low', value: summary.low },
    { key: 'unknown', name: 'Unknown', value: summary.unknown },
    { key: 'none', name: 'None known', value: summary.none ?? 0 },
  ]
  return (
    <div style={{ height }} role="img" aria-label={`Severity distribution: ${data.map((d) => `${d.name} ${d.value}`).join(', ')}`}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="var(--app-border)" />
          <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: 'var(--app-muted)' }} />
          <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: 'var(--app-muted)' }} />
          <Tooltip cursor={{ fill: 'var(--app-subtle)' }} contentStyle={tooltipStyle} formatter={(v) => [`${v} pair${v === 1 ? '' : 's'}`, 'Medicine pairs']} />
          <Bar dataKey="value" radius={[6, 6, 0, 0]} maxBarSize={44}>
            {data.map((d) => (
              <Cell key={d.key} fill={severityColor(d.key)} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export { tooltipStyle }
