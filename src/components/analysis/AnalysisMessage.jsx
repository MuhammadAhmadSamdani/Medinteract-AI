import { useState } from 'react'
import { AlertTriangle, Download, Printer, Pencil, RotateCcw, ScrollText, ChevronDown } from 'lucide-react'
import { ProcessingSteps } from './ProcessingSteps'
import { MedicineReview } from './MedicineReview'
import { PatientAnalysis } from './PatientAnalysis'
import { DoctorAnalysis } from './DoctorAnalysis'
import { DemoBanner, Disclaimer } from './Notices'
import { Button, Dropdown, MenuItem } from '../ui'
import { formatDateTime, cn } from '../../utils'

function SourceDetails({ ocr }) {
  const [open, setOpen] = useState(false)
  if (!ocr) return null
  return (
    <div className="rounded-xl border border-line">
      <button onClick={() => setOpen(!open)} aria-expanded={open} className="flex w-full items-center gap-2 px-3.5 py-2.5 text-left text-[13px] font-medium">
        <ScrollText className="size-4 text-muted" />
        <span className="flex-1">Extraction source & text</span>
        <ChevronDown className={cn('size-4 text-faint transition-transform', open && 'rotate-180')} />
      </button>
      {open && (
        <div className="space-y-2 border-t border-line px-3.5 py-3">
          {ocr.sources?.map((s) => (
            <p key={s.name} className="text-xs text-muted">
              <span className="font-medium text-fg">{s.name}:</span> {s.note}
            </p>
          ))}
          {!ocr.sources?.length && <p className="text-xs text-muted">Text entered by the user.</p>}
          <pre className="scroll-thin max-h-56 overflow-auto whitespace-pre-wrap rounded-lg bg-subtle p-3 font-mono text-xs leading-relaxed">{ocr.text || '(empty)'}</pre>
        </div>
      )}
    </div>
  )
}

export function AnalysisMessage({ analysis, view, busy, onConfirm, onEdit, onRetry, onDownload, onPrint }) {
  const { status } = analysis

  if (status === 'interrupted' || status === 'error')
    return (
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-surface p-4 text-sm">
        <AlertTriangle className="size-5 text-fg" />
        <span className="flex-1">{status === 'error' ? analysis.error || 'The analysis failed.' : 'This analysis was interrupted before it finished.'}</span>
        {onRetry && (
          <Button size="sm" icon={RotateCcw} disabled={busy} onClick={onRetry}>
            Retry
          </Button>
        )}
      </div>
    )

  if (status === 'processing' || status === 'checking') return <ProcessingSteps current={analysis.step} status={status} />

  if (status === 'review')
    return (
      <div className="space-y-3">
        <ProcessingSteps current={6} status="review" compact />
        {analysis.ocr?.sources?.some((s) => s.method === 'mock-substituted') && (
          <p className="rounded-lg border border-dashed border-line-strong bg-subtle px-3 py-2 text-xs text-fg">
            Mock OCR: uploaded files were not actually read. Fictional sample prescription text was substituted so the workflow can be demonstrated.
          </p>
        )}
        <MedicineReview initial={analysis.medicines} onConfirm={onConfirm} busy={busy} />
        <SourceDetails ocr={analysis.ocr} />
      </div>
    )

  // complete
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold">{view === 'doctor' ? 'Clinical interaction analysis' : 'Your prescription analysis'}</h3>
          <p className="text-xs text-muted">{formatDateTime(analysis.completedAt)}</p>
        </div>
        <DemoBanner />
      </div>

      {view === 'doctor' ? <DoctorAnalysis analysis={analysis} /> : <PatientAnalysis analysis={analysis} />}

      <SourceDetails ocr={analysis.ocr} />
      <Disclaimer />

      <div className="flex flex-wrap gap-2">
        <Button size="sm" icon={Pencil} disabled={busy} onClick={onEdit}>
          Edit medicines
        </Button>
        <Dropdown
          side="top"
          trigger={({ toggle }) => (
            <Button size="sm" icon={Download} onClick={toggle}>
              Download report
            </Button>
          )}
        >
          <MenuItem icon={Download} onClick={onDownload}>
            Download PDF
          </MenuItem>
          <MenuItem icon={Printer} onClick={onPrint}>
            Print-friendly view
          </MenuItem>
        </Dropdown>
      </div>
    </div>
  )
}
