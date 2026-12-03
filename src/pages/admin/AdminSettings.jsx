import { useState } from 'react'
import { RotateCcw } from 'lucide-react'
import { PageHeader, Panel } from '../../components/admin/AdminUI'
import { Badge, Button, ConfirmDialog } from '../../components/ui'
import { USE_MOCK, DEMO_BACKEND, ENDPOINTS } from '../../services/config'
import { resetDemoData } from '../../services/dataStore'
import { useToast } from '../../context/ToastContext'

const LABELS = {
  base: 'Core API',
  ocr: 'OCR service',
  parser: 'Prescription parser',
  mapping: 'Medicine mapping',
  interactions: 'Drug interaction database',
  rag: 'RAG explanation service',
  inference: 'Model inference',
  datasets: 'Dataset storage',
  training: 'Training service',
}

export default function AdminSettings() {
  const [confirm, setConfirm] = useState(false)
  const toast = useToast()
  return (
    <>
      <PageHeader title="Settings" description="Service configuration for future backend integration." />
      <div className="space-y-5">
        <Panel title="Service mode" actions={<Badge tone={USE_MOCK || DEMO_BACKEND ? 'amber' : 'accent'}>{USE_MOCK ? 'Mock services' : DEMO_BACKEND ? 'Demo backend' : 'Live services'}</Badge>}>
          <p className="text-sm text-muted">
            Set <code className="rounded bg-subtle px-1 py-0.5 text-xs">VITE_USE_MOCK_SERVICES=false</code> and fill in the endpoint variables in <code className="rounded bg-subtle px-1 py-0.5 text-xs">.env.local</code> to connect real services. See <code className="rounded bg-subtle px-1 py-0.5 text-xs">.env.example</code>.
          </p>
        </Panel>
        <Panel title="API endpoints">
          <dl className="divide-y divide-line text-sm">
            {Object.entries(ENDPOINTS).map(([k, v]) => (
              <div key={k} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <dt>{LABELS[k] || k}</dt>
                <dd className="break-all font-mono text-xs text-muted">{v || <Badge>Not configured</Badge>}</dd>
              </div>
            ))}
          </dl>
        </Panel>
        <Panel title="Pipeline">
          <p className="text-sm leading-relaxed text-muted">
            Prescription Upload → OCR → Text Extraction → Medicine Identification → Brand-to-Generic Mapping → Dosage Extraction → User Verification → Drug Interaction Database → RAG Explanation → Patient/Doctor Results
          </p>
          <p className="mt-2 text-xs text-faint">The interaction database is the source of evidence; the RAG layer only explains retrieved records.</p>
        </Panel>
        <Panel title="Demo data">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted">Restore the sample medicine, interaction, dataset and model records.</p>
            <Button variant="danger-ghost" icon={RotateCcw} onClick={() => setConfirm(true)}>
              Reset demo data
            </Button>
          </div>
        </Panel>
      </div>
      <ConfirmDialog
        open={confirm}
        onClose={() => setConfirm(false)}
        title="Reset demo data?"
        description="All admin edits to medicines, interactions, datasets and models will be replaced with the original sample records."
        confirmLabel="Reset"
        onConfirm={() => {
          resetDemoData()
          toast.success('Demo data restored')
        }}
      />
    </>
  )
}
