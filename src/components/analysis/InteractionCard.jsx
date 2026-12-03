import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown } from 'lucide-react'
import { SeverityBadge } from './SeverityBadge'
import { Badge } from '../ui'
import { SEVERITY } from '../../utils/severity'
import { T } from '../../data/translations'
import { cn } from '../../utils'

const List = ({ items }) => (
  <ul className="list-disc space-y-0.5 pl-4 marker:text-faint">
    {items.map((i) => (
      <li key={i}>{i}</li>
    ))}
  </ul>
)

const Row = ({ label, children }) => (
  <div className="grid gap-1 sm:grid-cols-[180px_1fr] sm:gap-4">
    <dt className="text-xs font-medium text-muted">{label}</dt>
    <dd className="text-[13px] leading-relaxed">{children}</dd>
  </div>
)

export function InteractionCard({ ix, view = 'patient', lang = 'en', defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen)
  const t = T[lang]
  const ur = lang === 'ur' && view === 'patient'
  return (
    <div className={cn('overflow-hidden rounded-xl border border-l-[3px] border-line bg-surface', SEVERITY[ix.severity].bar)}>
      <button onClick={() => setOpen(!open)} aria-expanded={open} className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-subtle/60">
        <div className="min-w-0 flex-1">
          <div className="text-sm font-medium">
            {ix.aName} <span className="text-faint">+</span> {ix.bName}
          </div>
          <div className="truncate text-xs text-muted">
            {ix.aGeneric} + {ix.bGeneric}
            {view === 'doctor' && ` · ${ix.type}`}
          </div>
        </div>
        <SeverityBadge severity={ix.severity} label={view === 'patient' ? t.severity[ix.severity] : undefined} />
        <ChevronDown className={cn('size-4 shrink-0 text-faint transition-transform', open && 'rotate-180')} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} transition={{ duration: 0.18 }} className="overflow-hidden">
            <div className="border-t border-line px-4 py-3">
              {view === 'patient' ? (
                <div dir={ur ? 'rtl' : 'ltr'} className={cn('space-y-3 text-[13px] leading-relaxed', ur && 'urdu text-[15px]')}>
                  <p>{ix.patient?.[lang] || ix.patient?.en || ix.description}</p>
                  {t.severityMeaning[ix.severity] && <p className="text-muted">{t.severityMeaning[ix.severity]}</p>}
                  {!ur && (
                    <>
                      <div>
                        <div className="mb-1 text-xs font-medium text-muted">{t.symptoms}</div>
                        <List items={ix.sideEffects} />
                      </div>
                      <div>
                        <div className="mb-1 text-xs font-medium text-muted">{t.precautions}</div>
                        <List items={ix.precautions} />
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <dl className="space-y-2.5">
                  <Row label="Description">{ix.description}</Row>
                  <Row label="Interaction type">{ix.type}</Row>
                  <Row label="Mechanism">{ix.mechanism}</Row>
                  <Row label="Clinical consequences">{ix.consequences}</Row>
                  <Row label="Potential risks">
                    <List items={ix.risks} />
                  </Row>
                  <Row label="Possible side effects">
                    <List items={ix.sideEffects} />
                  </Row>
                  <Row label="Precautions">
                    <List items={ix.precautions} />
                  </Row>
                  <Row label="Monitoring considerations">
                    <List items={ix.monitoring} />
                  </Row>
                  <Row label="Matched ingredients">{ix.matchedIngredients?.join(' ↔ ')}</Row>
                  <Row label="Evidence / reference">{ix.reference || <span className="text-muted">No verified reference attached — demo record.</span>}</Row>
                  <Row label="Verification">
                    <Badge tone="amber">Not clinically verified (sample data)</Badge>
                  </Row>
                </dl>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
