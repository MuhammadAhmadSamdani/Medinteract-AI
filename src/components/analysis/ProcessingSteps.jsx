import { motion } from 'framer-motion'
import { Check, Circle, UserCheck } from 'lucide-react'
import { PIPELINE_STEPS, IS_MOCK_ANALYSIS } from '../../services/analysisService'
import { Spinner, Skeleton } from '../ui'
import { cn } from '../../utils'

/**
 * @param {number} current index of the running step
 * @param {'processing'|'review'|'checking'|'complete'} status
 */
export function ProcessingSteps({ current, status, compact }) {
  const reviewPause = status === 'review'
  if (reviewPause)
    return (
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl border border-line bg-surface px-4 py-3 text-sm">
        <span className="flex size-5 items-center justify-center rounded-full bg-accent text-on-accent">
          <Check className="size-3" strokeWidth={3} />
        </span>
        <span className="font-medium">Extraction complete</span>
        <span className="text-muted">Steps 1–6 of {PIPELINE_STEPS.length} · waiting for your verification before checking interactions</span>
        {IS_MOCK_ANALYSIS && <span className="ml-auto text-[11px] font-medium uppercase tracking-wide text-faint">Simulated · mock services</span>}
      </div>
    )
  return (
    <div className="rounded-2xl border border-line bg-surface p-4" aria-live="polite">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold">{status === 'complete' ? 'Processing complete' : reviewPause ? 'Waiting for your verification' : 'Analyzing prescription'}</h3>
        {IS_MOCK_ANALYSIS && <span className="text-[11px] font-medium uppercase tracking-wide text-faint">Simulated workflow · mock services</span>}
      </div>
      <ol className={cn('grid gap-1.5', compact ? 'sm:grid-cols-2' : '')}>
        {PIPELINE_STEPS.map((s, i) => {
          const done = status === 'complete' || i < current || (reviewPause && i <= 5)
          const active = !done && i === current && !reviewPause
          return (
            <motion.li
              key={s.key}
              initial={{ opacity: 0, x: -4 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.03 }}
              className={cn('flex items-center gap-2.5 text-sm', done ? 'text-fg' : active ? 'font-medium text-fg' : 'text-faint')}
            >
              <span className="flex size-5 items-center justify-center">
                {done ? (
                  <span className="flex size-5 items-center justify-center rounded-full bg-accent text-on-accent">
                    <Check className="size-3" strokeWidth={3} />
                  </span>
                ) : active ? (
                  <Spinner className="text-accent" />
                ) : (
                  <Circle className="size-4" />
                )}
              </span>
              {i + 1}. {s.label}
            </motion.li>
          )
        })}
      </ol>
      {reviewPause && (
        <p className="mt-3 flex items-center gap-2 rounded-lg bg-accent-soft px-3 py-2 text-xs text-accent-text">
          <UserCheck className="size-4" /> Review the identified medicines below, then confirm to check interactions.
        </p>
      )}
      {!reviewPause && status !== 'complete' && (
        <div className="mt-4 space-y-2">
          <Skeleton className="h-3 w-3/4" />
          <Skeleton className="h-3 w-1/2" />
        </div>
      )}
    </div>
  )
}
