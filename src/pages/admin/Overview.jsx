import { Database, Cpu, Rocket, Pill, GitCompareArrows, Tag } from 'lucide-react'
import { PageHeader, StatCard, Panel } from '../../components/admin/AdminUI'
import { useCollection } from '../../hooks'
import { datasetsDb, modelsDb, medicinesDb, interactionsDb, activityDb } from '../../services/dataStore'
import { formatDateTime } from '../../utils'
import { USE_MOCK, DEMO_BACKEND } from '../../services/config'
import { Badge } from '../../components/ui'

export default function Overview() {
  const datasets = useCollection(datasetsDb)
  const models = useCollection(modelsDb)
  const medicines = useCollection(medicinesDb)
  const interactions = useCollection(interactionsDb)
  const activity = useCollection(activityDb)
  const active = models.find((m) => m.deployment === 'selected')

  return (
    <>
      <PageHeader
        title="Dashboard Overview"
        description="Demonstration administration. Records are stored in this browser; no model is trained or deployed."
        actions={<Badge tone={USE_MOCK || DEMO_BACKEND ? 'amber' : 'accent'}>{USE_MOCK ? 'Mock services active' : DEMO_BACKEND ? 'Demo backend (mock services)' : 'Backend connected'}</Badge>}
      />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <StatCard label="Uploaded datasets" value={datasets.length} icon={Database} hint={`${datasets.filter((d) => d.validation === 'valid').length} validated`} />
        <StatCard label="Available model files" value={models.length} icon={Cpu} hint="Metadata only" />
        <StatCard label="Active model" value={active?.name || 'None'} icon={Rocket} hint={active ? 'Selected for future deployment' : 'No model selected'} />
        <StatCard label="Medicine records" value={medicines.length} icon={Pill} hint="Sample data" />
        <StatCard label="Interaction records" value={interactions.length} icon={GitCompareArrows} hint="Sample data" />
        <StatCard label="Model version" value={active?.version || '—'} icon={Tag} hint={active?.type} />
      </div>
      <Panel title="Recent administrative activity" className="mt-6">
        {activity.length === 0 ? (
          <p className="text-sm text-muted">No activity yet.</p>
        ) : (
          <ul className="divide-y divide-line">
            {activity.slice(0, 10).map((a) => (
              <li key={a.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
                <span>{a.text}</span>
                <span className="text-xs text-faint">{formatDateTime(a.at)}</span>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </>
  )
}
