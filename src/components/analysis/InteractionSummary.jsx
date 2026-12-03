import { SeverityDot } from './SeverityBadge'

export function InteractionSummary({ summary }) {
  const items = [
    { label: 'Medicines identified', value: summary.medicines },
    { label: 'Pairs checked', value: summary.pairsChecked },
    { label: 'Interactions detected', value: summary.interactions },
    { label: 'High', value: summary.high, sev: 'high' },
    { label: 'Moderate', value: summary.moderate, sev: 'moderate' },
    { label: 'Low', value: summary.low, sev: 'low' },
    { label: 'Unknown / unverified', value: summary.unknown, sev: 'unknown' },
  ]
  return (
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-4 lg:grid-cols-7">
      {items.map((i) => (
        <div key={i.label} className="bg-surface px-3 py-2.5">
          <dt className="flex items-center gap-1.5 text-xs text-muted">
            {i.sev && <SeverityDot severity={i.sev} />}
            {i.label}
          </dt>
          <dd className="mt-0.5 text-lg font-semibold tabular-nums">{i.value}</dd>
        </div>
      ))}
    </dl>
  )
}
