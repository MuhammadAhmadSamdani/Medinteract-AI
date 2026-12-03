import { FlaskConical, ShieldAlert, Timer } from 'lucide-react'
import { BRAND } from '../../config/branding'
import { cn } from '../../utils'

export function DemoBanner({ className }) {
  return (
    <div
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800 ring-1 ring-inset ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-400/25',
        className,
      )}
      role="note"
    >
      <FlaskConical className="size-3.5" />
      {BRAND.demoLabel}
    </div>
  )
}

export function Disclaimer({ className, text = BRAND.disclaimer }) {
  return (
    <div className={cn('flex gap-2.5 rounded-xl border border-line bg-subtle/60 px-3.5 py-3 text-xs leading-relaxed text-muted', className)} role="note">
      <ShieldAlert className="mt-0.5 size-4 shrink-0" />
      <p>{text}</p>
    </div>
  )
}

export function TemporaryIndicator() {
  return (
    <div className="flex flex-col items-center gap-1 py-2 text-center" role="status">
      <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1 text-[13px] font-medium">
        <Timer className="size-3.5" /> Temporary Analysis
      </span>
      <span className="text-xs text-muted">This analysis will not be saved to your local history.</span>
    </div>
  )
}
