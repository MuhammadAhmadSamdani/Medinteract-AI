import { useMemo } from 'react'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts'
import { Database, Cpu, Rocket, Pill, GitCompareArrows, Tag, Clock } from 'lucide-react'
import { PageHeader, StatCard, Panel } from '../../components/admin/AdminUI'
import { tooltipStyle } from '../../components/analysis/SeverityChart'
import { useCollection } from '../../hooks'
import { useAuth } from '../../context/AuthContext'
import { datasetsDb, modelsDb, medicinesDb, interactionsDb, activityDb } from '../../services/dataStore'
import { formatDateTime } from '../../utils'
import { USE_MOCK, DEMO_BACKEND } from '../../services/config'

const SEVERITIES = [
  { key: 'high', label: 'High' },
  { key: 'moderate', label: 'Moderate' },
  { key: 'low', label: 'Low' },
  { key: 'unknown', label: 'Unknown' },
]
const axis = { fontSize: 11, fill: 'var(--app-muted)' }

export default function Overview() {
  const { user } = useAuth()
  const datasets = useCollection(datasetsDb)
  const models = useCollection(modelsDb)
  const medicines = useCollection(medicinesDb)
  const interactions = useCollection(interactionsDb)
  const activity = useCollection(activityDb)
  const active = models.find((m) => m.deployment === 'selected')

  const severity = useMemo(
    () => SEVERITIES.map((s) => ({ ...s, value: interactions.filter((i) => (i.severity || 'unknown') === s.key).length })).filter((s) => s.value),
    [interactions],
  )
  const records = [
    { name: 'Datasets', value: datasets.length },
    { name: 'Models', value: models.length },
    { name: 'Medicines', value: medicines.length },
    { name: 'Interactions', value: interactions.length },
  ]
  const status = USE_MOCK ? 'Mock services active' : DEMO_BACKEND ? 'Demo backend (mock services)' : 'Backend connected'

  return (
    <>
      <PageHeader
        title={`Welcome back${user?.name ? `, ${user.name.split(' ')[0]}` : ''}`}
        description="Demonstration administration. Records are stored in this browser; no model is trained or deployed."
        actions={<span className="admin-status"><span className="admin-status-dot" />{status}</span>}
      />

      <div className="admin-stats-grid">
        <StatCard label="Uploaded datasets" value={datasets.length} icon={Database} hint={`${datasets.filter((d) => d.validation === 'valid').length} validated`} />
        <StatCard label="Available model files" value={models.length} icon={Cpu} hint="Metadata only" />
        <StatCard label="Active model" value={active?.name || 'None'} icon={Rocket} hint={active ? 'Selected for future deployment' : 'No model selected'} />
        <StatCard label="Medicine records" value={medicines.length} icon={Pill} hint="Sample data" />
        <StatCard label="Interaction records" value={interactions.length} icon={GitCompareArrows} hint="Sample data" />
        <StatCard label="Model version" value={active?.version || '—'} icon={Tag} hint={active?.type} />
      </div>

      <div className="admin-charts">
        <Panel title="Interaction records by severity">
          {severity.length ? (
            <div className="admin-donut">
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={severity} dataKey="value" nameKey="label" innerRadius={64} outerRadius={90} paddingAngle={1} stroke="var(--app-surface)" strokeWidth={2} animationDuration={500}>
                    {severity.map((s) => <Cell key={s.key} fill={`var(--severity-${s.key})`} />)}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} />
                </PieChart>
              </ResponsiveContainer>
              <ul className="admin-legend">
                {severity.map((s) => (
                  <li key={s.key}><span style={{ background: `var(--severity-${s.key})` }} />{s.label}<b>{s.value}</b></li>
                ))}
              </ul>
            </div>
          ) : <p className="text-sm text-muted">No interaction records yet.</p>}
        </Panel>
        <Panel title="Records in this browser">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={records} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="var(--app-border)" />
              <XAxis dataKey="name" tick={axis} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} tick={axis} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'var(--app-subtle)' }} />
              <Bar dataKey="value" name="Records" fill="var(--app-accent)" radius={[3, 3, 0, 0]} maxBarSize={56} animationDuration={500} />
            </BarChart>
          </ResponsiveContainer>
        </Panel>
      </div>

      <Panel title="Recent administrative activity" className="mt-5">
        {activity.length === 0 ? (
          <p className="text-sm text-muted">No activity yet.</p>
        ) : (
          <ol className="admin-timeline">
            {activity.slice(0, 10).map((a) => (
              <li key={a.id}>
                <span className="admin-timeline-dot" />
                <span className="admin-timeline-text">{a.text}</span>
                <span className="admin-timeline-time"><Clock size={12} /> {formatDateTime(a.at)}</span>
              </li>
            ))}
          </ol>
        )}
      </Panel>
    </>
  )
}
