import { useState } from 'react'
import { InteractionSummary } from './InteractionSummary'
import { SeverityChart } from './SeverityChart'
import { InteractionCard } from './InteractionCard'
import { InteractionGraph } from './InteractionGraph'
import { MedicineTable, MappingTable } from './MedicineTable'
import { SeverityBadge } from './SeverityBadge'
import { cn } from '../../utils'

const TABS = [
  { key: 'interactions', label: 'Interactions' },
  { key: 'graph', label: 'Interaction graph' },
  { key: 'medicines', label: 'Medicines & dosage' },
  { key: 'mapping', label: 'Generic mapping' },
]

export function DoctorAnalysis({ analysis, initialTab = 'interactions' }) {
  const [tab, setTab] = useState(initialTab)
  const { medicines, result } = analysis
  const nameOf = (id) => {
    const m = medicines.find((x) => x.id === id)
    return m?.brand || m?.originalName
  }
  const unknownPairs = result.pairs.filter((p) => p.status === 'unknown')
  const pk = result.interactions.filter((i) => /pharmacokinetic/i.test(i.type)).length
  const pd = result.interactions.filter((i) => /pharmacodynamic/i.test(i.type)).length

  return (
    <div className="space-y-4">
      <InteractionSummary summary={result.summary} />

      <div role="tablist" aria-label="Doctor view sections" className="scroll-thin flex gap-1 overflow-x-auto border-b border-line">
        {TABS.map((t) => (
          <button
            key={t.key}
            role="tab"
            aria-selected={tab === t.key}
            onClick={() => setTab(t.key)}
            className={cn(
              '-mb-px whitespace-nowrap border-b-2 px-3 py-2 text-[13px] font-medium transition-colors',
              tab === t.key ? 'border-fg text-fg' : 'border-transparent text-muted hover:text-fg',
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div role="tabpanel">
        {tab === 'interactions' && (
          <div className="grid gap-4 lg:grid-cols-[1fr_260px]">
            <div className="space-y-2">
              {result.interactions.length === 0 ? (
                <div className="rounded-xl border border-l-[3px] border-line border-l-line-strong p-3.5 text-sm">
                  No known interactions were detected in the available data. This does not establish that the combination is safe.
                </div>
              ) : (
                result.interactions.map((ix, i) => <InteractionCard key={ix.id} ix={ix} view="doctor" defaultOpen={i === 0} />)
              )}
              {unknownPairs.length > 0 && (
                <div className="rounded-xl border border-dashed border-line-strong p-3.5">
                  <div className="mb-2 text-xs font-medium text-muted">Pairs not checked — medicine not found in database ({unknownPairs.length})</div>
                  <div className="flex flex-wrap gap-1.5">
                    {unknownPairs.map((p) => (
                      <span key={p.aId + p.bId} className="inline-flex items-center gap-1.5 rounded-md bg-subtle px-2 py-1 text-xs">
                        {nameOf(p.aId)} + {nameOf(p.bId)} <SeverityBadge severity="unknown" />
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <div className="space-y-3">
              <div className="rounded-xl border border-line p-3">
                <div className="mb-1 text-xs font-medium text-muted">Severity distribution (all pairs)</div>
                <SeverityChart summary={result.summary} height={180} />
              </div>
              <div className="rounded-xl border border-line p-3 text-[13px]">
                <div className="mb-1.5 text-xs font-medium text-muted">Interaction mechanisms</div>
                <div className="flex justify-between">
                  <span>Pharmacokinetic</span>
                  <span className="font-semibold tabular-nums">{pk}</span>
                </div>
                <div className="flex justify-between">
                  <span>Pharmacodynamic</span>
                  <span className="font-semibold tabular-nums">{pd}</span>
                </div>
                <p className="mt-2 text-xs text-muted">Some records involve both mechanisms.</p>
              </div>
            </div>
          </div>
        )}
        {tab === 'graph' && <InteractionGraph analysis={analysis} />}
        {tab === 'medicines' && (
          <div className="space-y-2">
            <p className="text-xs text-muted">Strength is the amount of active ingredient per unit (e.g. 500 mg per tablet). Prescribed dose is how much is taken each time (e.g. 2 tablets).</p>
            <MedicineTable medicines={medicines} />
          </div>
        )}
        {tab === 'mapping' && (
          <div className="space-y-2">
            <p className="text-xs text-muted">Mappings come from the explicitly labelled sample medicine table. Connect a verified medicine database via medicineMappingService.</p>
            <MappingTable medicines={medicines} />
          </div>
        )}
      </div>
    </div>
  )
}
