import { SEVERITY } from '../../utils/severity'
import { cn } from '../../utils'

export function SeverityBadge({ severity, label, className }) {
  const s = SEVERITY[severity] || SEVERITY.unknown
  return (
    <span className={cn('inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset', s.badge, className)}>
      <span className={cn('size-1.5 rounded-full', severity === 'high' ? 'bg-on-accent' : s.dot)} aria-hidden />
      {label || s.label}
    </span>
  )
}

export function SeverityDot({ severity, className }) {
  return <span className={cn('inline-block size-2 rounded-full', (SEVERITY[severity] || SEVERITY.unknown).dot, className)} aria-hidden />
}
