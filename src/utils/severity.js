export const SEVERITY_ORDER = ['high', 'moderate', 'low', 'unknown', 'none']

export const SEVERITY = {
  high: {
    label: 'High',
    color: '#dc2626',
    badge: 'bg-red-50 text-red-700 ring-red-600/20 dark:bg-red-500/10 dark:text-red-300 dark:ring-red-400/30',
    dot: 'bg-red-600 dark:bg-red-400',
    bar: 'border-l-red-600 dark:border-l-red-400',
  },
  moderate: {
    label: 'Moderate',
    color: '#d97706',
    badge: 'bg-amber-50 text-amber-800 ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-400/30',
    dot: 'bg-amber-500 dark:bg-amber-400',
    bar: 'border-l-amber-500 dark:border-l-amber-400',
  },
  low: {
    label: 'Low',
    color: '#2563eb',
    badge: 'bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-500/10 dark:text-blue-300 dark:ring-blue-400/30',
    dot: 'bg-blue-600 dark:bg-blue-400',
    bar: 'border-l-blue-600 dark:border-l-blue-400',
  },
  none: {
    label: 'No known interaction',
    color: '#16a34a',
    badge: 'bg-green-50 text-green-700 ring-green-600/20 dark:bg-green-500/10 dark:text-green-300 dark:ring-green-400/30',
    dot: 'bg-green-600 dark:bg-green-400',
    bar: 'border-l-green-600 dark:border-l-green-400',
  },
  unknown: {
    label: 'Unknown',
    color: '#9ca3af',
    badge: 'bg-neutral-100 text-neutral-700 ring-neutral-500/20 dark:bg-white/5 dark:text-neutral-300 dark:ring-white/15',
    dot: 'bg-neutral-400',
    bar: 'border-l-neutral-400',
  },
}

export const severityRank = (s) => SEVERITY_ORDER.indexOf(s)
