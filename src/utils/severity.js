export const SEVERITY_ORDER = ['high', 'moderate', 'low', 'unknown', 'none']

export const SEVERITY = {
  high: {
    label: 'High',
    color: '#171717',
    badge: 'bg-accent font-semibold text-on-accent ring-accent',
    dot: 'bg-[var(--severity-high)]',
    bar: 'border-l-[var(--severity-high)]',
  },
  moderate: {
    label: 'Moderate',
    color: '#383838',
    dash: '8 4',
    badge: 'bg-subtle text-fg ring-line-strong',
    dot: 'bg-[var(--severity-moderate)]',
    bar: 'border-l-[var(--severity-moderate)]',
  },
  low: {
    label: 'Low',
    color: '#505050',
    dash: '3 3',
    badge: 'bg-surface text-fg ring-line',
    dot: 'bg-[var(--severity-low)]',
    bar: 'border-l-[var(--severity-low)]',
  },
  none: {
    label: 'No known interaction',
    color: '#555555',
    badge: 'bg-surface text-muted ring-line',
    dot: 'bg-[var(--severity-none)]',
    bar: 'border-l-[var(--severity-none)]',
  },
  unknown: {
    label: 'Unknown',
    color: '#5a5a5a',
    dash: '1 5',
    badge: 'border border-dashed border-line-strong bg-subtle text-muted ring-0',
    dot: 'bg-[var(--severity-unknown)]',
    bar: 'border-l-[var(--severity-unknown)]',
  },
}

export const severityRank = (s) => SEVERITY_ORDER.indexOf(s)
export const severityColor = (severity) => `var(--severity-${severity})`
