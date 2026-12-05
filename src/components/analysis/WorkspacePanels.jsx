import { useState } from 'react'
import { BookOpenText, ChevronRight, ClipboardCheck, FileText, FlaskConical, Plus, ScanLine, ShieldAlert, Upload } from 'lucide-react'
import { AttachmentPreview } from '../composer/FilePreview'
import { SeverityBadge } from './SeverityBadge'
import { SAMPLE_PRESCRIPTIONS } from '../../data/samplePrescriptions'
import { DEMO_BACKEND, USE_MOCK } from '../../services/config'
import { formatDateTime } from '../../utils'

export const reviewSteps = [
  { title: 'Add a prescription', detail: 'Upload a file, scan a document or enter medicine names.', icon: Upload },
  { title: 'Verify the medicines', detail: 'Check the extracted names and doses.', icon: ScanLine },
  { title: 'Review interactions', detail: 'Open the report and ask questions about its findings.', icon: ClipboardCheck },
]

export const statusLabel = {
  processing: 'Reading prescription',
  review: 'Ready to verify',
  checking: 'Checking interactions',
  complete: 'Report ready',
  interrupted: 'Interrupted',
  error: 'Needs attention',
}

export function IntakeGuide({ onSample, busy }) {
  return (
    <aside className="workspace-rail" aria-label="Review guide">
      <section className="work-card work-card-pad">
        <h2 className="work-card-heading">Review workflow</h2>
        <ol className="review-workflow">
          {reviewSteps.map(({ title, detail, icon: Icon }) => (
            <li key={title}>
              <span className="workflow-icon"><Icon size={17} strokeWidth={1.8} /></span>
              <div><h3>{title}</h3><p>{detail}</p></div>
            </li>
          ))}
        </ol>
      </section>
      <section className="work-card work-card-pad">
        <div className="work-card-title-row"><h2 className="work-card-heading">Sample prescriptions</h2><FlaskConical size={17} /></div>
        <p className="work-card-description">Fictional cases for testing the workflow.</p>
        <ul className="sample-list">
          {SAMPLE_PRESCRIPTIONS.map((sample) => (
            <li key={sample.id}>
              <button type="button" disabled={busy} onClick={() => onSample(sample.id)}>
                <FileText size={16} /><span>{sample.label}</span><Plus size={15} />
              </button>
            </li>
          ))}
        </ul>
      </section>
    </aside>
  )
}

export function DemoNote() {
  if (!USE_MOCK && !DEMO_BACKEND) return null
  return (
    <div className="workspace-demo-note" role="note">
      <ShieldAlert size={18} />
      <p><strong>Demo data.</strong> Use fictional prescriptions for testing. {DEMO_BACKEND ? 'Files are processed by the local demo server.' : 'Files are processed in this browser.'}</p>
    </div>
  )
}

export function CaseSource({ source, records, activeId, onSelect }) {
  return (
    <aside className="workspace-rail" aria-label="Case files">
      <section className="work-card work-card-pad">
        <div className="work-card-title-row"><h2 className="work-card-heading">Prescription source</h2><FileText size={18} /></div>
        {source?.attachments?.length > 0 && (
          <div className="case-attachments mt-3 grid gap-2">
            {source.attachments.map((attachment) => <AttachmentPreview key={attachment.id} att={attachment} large />)}
          </div>
        )}
        {source?.text && <p className="case-source-text">{source.text}</p>}
        {source && <p className="work-card-description mt-3">{formatDateTime(source.createdAt)}</p>}
        {!source && <p className="work-card-description">The source is unavailable for this record.</p>}
      </section>
      {records.length > 1 && (
        <section className="work-card work-card-pad">
          <h2 className="work-card-heading">Prescriptions in this case</h2>
          <ul className="sample-list">
            {[...records].reverse().map((record) => (
              <li key={record.id}>
                <button type="button" aria-pressed={record.id === activeId} onClick={() => onSelect(record.id)}>
                  <FileText size={16} />
                  <span><strong>{statusLabel[record.analysis.status] || 'Prescription'}</strong><small>{formatDateTime(record.analysis.createdAt)}</small></span>
                  <ChevronRight size={15} />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
      <DemoNote />
    </aside>
  )
}

export function ReportEvidence({ analysis, onOpenReport }) {
  const summary = analysis?.result?.summary
  const interactions = analysis?.result?.interactions || []
  return (
    <aside className="workspace-rail" aria-label="Report evidence">
      <section className="work-card work-card-pad">
        <div className="work-card-title-row"><h2 className="work-card-heading">Report evidence</h2><BookOpenText size={18} /></div>
        {summary && (
          <dl className="evidence-counts">
            <div><dt>Medicines</dt><dd>{summary.medicines}</dd></div>
            <div><dt>Pairs checked</dt><dd>{summary.pairsChecked}</dd></div>
          </dl>
        )}
        {interactions.length ? (
          <ul className="evidence-records">
            {interactions.slice(0, 4).map((item) => (
              <li key={item.id}>
                <strong>{item.aName} + {item.bName}</strong>
                <SeverityBadge severity={item.severity} />
                <p>{item.reference || 'Sample interaction record'}</p>
              </li>
            ))}
          </ul>
        ) : <p className="work-card-description mt-3">The report has no interaction records to cite.</p>}
        <button type="button" className="work-button work-button-outline mt-4" onClick={onOpenReport}>Open full report</button>
      </section>
      <DemoNote />
    </aside>
  )
}

function greeting(now) {
  const h = now.getHours()
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'
}

export function DashboardHero({ name, conversations, temporary }) {
  const analyses = conversations.flatMap((c) => c.messages.filter((m) => m.analysis).map((m) => m.analysis))
  const complete = analyses.filter((a) => a.status === 'complete')
  const sum = (key) => complete.reduce((total, a) => total + (a.result?.summary?.[key] || 0), 0)
  const stats = [
    { label: 'Saved cases', value: conversations.length },
    { label: 'Reports ready', value: complete.length },
    { label: 'Interactions found', value: sum('interactions') },
    { label: 'High severity', value: sum('high'), alert: sum('high') > 0 },
  ]
  const first = name?.trim().split(/\s+/)[0]
  const [now] = useState(() => new Date())
  const today = now.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })
  return (
    <header className="dash-head">
      <div className="dash-head-row">
        <div>
          <p className="dash-date">{temporary ? 'Temporary case · not saved' : today}</p>
          <h1>{temporary ? 'New temporary case' : `${greeting(now)}${first ? `, ${first}` : ''}.`}</h1>
          <p className="dash-lede">{temporary ? 'This case will not be saved to your history. Add a prescription below to check it.' : 'Add a prescription below, confirm the medicines, then read the interaction report.'}</p>
        </div>
      </div>
      {!temporary && (
        <dl className="dash-stats" aria-label="Your activity">
          {stats.map(({ label, value, alert }) => (
            <div key={label} data-alert={alert || undefined}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      )}
    </header>
  )
}
