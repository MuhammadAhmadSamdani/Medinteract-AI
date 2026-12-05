import { useMemo } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, Cell } from 'recharts'
import { PageHeader, StatCard, Panel } from '../../components/admin/AdminUI'
import { SeverityChart, tooltipStyle } from '../../components/analysis/SeverityChart'
import { useHistory } from '../../context/HistoryContext'
import { EmptyState } from '../../components/ui'
import { ChartColumn } from 'lucide-react'

const axis = { fontSize: 11, fill: 'var(--app-muted)' }

export default function Statistics() {
  const { conversations } = useHistory()

  const stats = useMemo(() => {
    const analyses = conversations.flatMap((c) => c.messages.filter((m) => m.analysis?.status === 'complete').map((m) => ({ ...m.analysis, at: m.analysis.completedAt })))
    const summary = { high: 0, moderate: 0, low: 0, unknown: 0, none: 0, interactions: 0, medicines: 0 }
    const medCount = {}
    analyses.forEach((a) => {
      for (const k of Object.keys(summary)) summary[k] += a.result.summary[k] || 0
      a.medicines.forEach((m) => {
        const n = m.generic || m.originalName
        medCount[n] = (medCount[n] || 0) + 1
      })
    })
    const topMeds = Object.entries(medCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([name, count]) => ({ name, count }))
    const days = [...Array(14)].map((_, i) => {
      const d = new Date()
      d.setHours(0, 0, 0, 0)
      d.setDate(d.getDate() - (13 - i))
      return d
    })
    const perDay = days.map((d) => ({
      day: d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
      analyses: analyses.filter((a) => {
        const x = new Date(a.at)
        return x >= d && x < new Date(d.getTime() + 86400000)
      }).length,
    }))
    return { analyses, summary, topMeds, perDay }
  }, [conversations])

  return (
    <>
      <PageHeader title="Analysis Statistics" description="Computed from analyses saved in this browser. Temporary analyses are never counted." />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Completed analyses" value={stats.analyses.length} />
        <StatCard label="Medicines analysed" value={stats.summary.medicines} />
        <StatCard label="Interactions detected" value={stats.summary.interactions} />
        <StatCard label="High-severity findings" value={stats.summary.high} />
      </div>
      {stats.analyses.length === 0 ? (
        <Panel className="mt-6">
          <EmptyState icon={ChartColumn} title="No analyses yet">
            Run a prescription analysis in the workspace to populate these charts.
          </EmptyState>
        </Panel>
      ) : (
        <div className="mt-6 grid gap-5 lg:grid-cols-2">
          <Panel title="Severity distribution (all checked pairs)">
            <SeverityChart summary={stats.summary} height={240} />
          </Panel>
          <Panel title="Analyses in the last 14 days">
            <div className="h-60">
              <ResponsiveContainer>
                <AreaChart data={stats.perDay} margin={{ left: -20, right: 8, top: 8 }}>
                  <CartesianGrid stroke="var(--app-border)" vertical={false} />
                  <XAxis dataKey="day" tick={axis} tickLine={false} axisLine={false} interval="preserveStartEnd" />
                  <YAxis allowDecimals={false} tick={axis} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Area type="monotone" dataKey="analyses" stroke="var(--app-text)" fill="var(--app-text)" fillOpacity={0.12} strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Panel>
          <Panel title="Most frequent medicines (generic)" className="lg:col-span-2">
            <div className="h-64">
              <ResponsiveContainer>
                <BarChart data={stats.topMeds} layout="vertical" margin={{ left: 40, right: 16 }}>
                  <CartesianGrid stroke="var(--app-border)" horizontal={false} />
                  <XAxis type="number" allowDecimals={false} tick={axis} tickLine={false} axisLine={false} />
                  <YAxis type="category" dataKey="name" tick={axis} tickLine={false} axisLine={false} width={110} />
                  <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'var(--app-subtle)' }} />
                  <Bar dataKey="count" name="Analyses" radius={[0, 6, 6, 0]} maxBarSize={22}>
                    {stats.topMeds.map((m) => (
                      <Cell key={m.name} fill="var(--app-text)" />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Panel>
        </div>
      )}
    </>
  )
}
