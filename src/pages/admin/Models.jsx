import { useState } from 'react'
import { Upload, Eye, Rocket, PowerOff, Trash2, Link2, Cpu, ShieldAlert } from 'lucide-react'
import { PageHeader, DataTable, StatusBadge, FileDrop } from '../../components/admin/AdminUI'
import { Button, IconButton, Modal, ConfirmDialog, Field, Input, Select, Textarea, Badge } from '../../components/ui'
import { useCollection } from '../../hooks'
import { modelsDb } from '../../services/dataStore'
import { modelService, MODEL_EXTS } from '../../services/adminServices'
import { useToast } from '../../context/ToastContext'
import { formatBytes, formatDate, formatDateTime } from '../../utils'

const TYPES = ['OCR', 'Medicine NER', 'Brand-to-generic mapping', 'Interaction classifier', 'Embedding / RAG retriever']

export default function Models() {
  const rows = useCollection(modelsDb)
  const toast = useToast()
  const [reg, setReg] = useState(false)
  const [form, setForm] = useState({ file: null, name: '', type: TYPES[0], version: '0.1.0', description: '' })
  const [details, setDetails] = useState(null)
  const [endpoint, setEndpoint] = useState(null)
  const [del, setDel] = useState(null)

  const register = async () => {
    try {
      await modelService.register(form.file, form)
      toast.success('Model registered (metadata only). The file was not executed or parsed.')
      setReg(false)
      setForm({ file: null, name: '', type: TYPES[0], version: '0.1.0', description: '' })
    } catch (e) {
      toast.error(e.message)
    }
  }

  return (
    <>
      <PageHeader
        title="Model Management"
        description="Register model files or configuration packages for a future inference backend."
        actions={
          <Button variant="primary" icon={Upload} onClick={() => setReg(true)}>
            Upload model
          </Button>
        }
      />
      <div className="mb-4 flex items-start gap-2 rounded-xl border border-line bg-subtle/60 px-3.5 py-3 text-xs text-muted">
        <ShieldAlert className="mt-0.5 size-4 shrink-0" />
        Uploaded model files are never executed, loaded or deserialised in the browser (untrusted formats such as .pkl can run arbitrary code). Only metadata is recorded; deployment requires a separate, sandboxed backend.
      </div>
      <DataTable
        rows={rows}
        emptyIcon={Cpu}
        emptyTitle="No models registered"
        searchKeys={['name', 'type', 'version', 'description']}
        filter={{ key: 'deployment', label: 'Deployment states', options: ['selected', 'inactive'].map((v) => ({ value: v, label: v[0].toUpperCase() + v.slice(1) })) }}
        columns={[
          { key: 'name', header: 'Model name', sortable: true, render: (r) => <span className="font-medium">{r.name}</span> },
          { key: 'type', header: 'Type', sortable: true },
          { key: 'version', header: 'Version' },
          { key: 'uploadedAt', header: 'Uploaded', sortable: true, render: (r) => formatDate(r.uploadedAt) },
          { key: 'size', header: 'Size', sortable: true, render: (r) => `${formatBytes(r.size)} · ${r.ext}` },
          { key: 'description', header: 'Description', className: 'max-w-[220px] truncate', render: (r) => <span className="text-muted">{r.description || '—'}</span> },
          { key: 'validation', header: 'Validation', render: (r) => <StatusBadge status={r.validation} /> },
          { key: 'deployment', header: 'Deployment', render: (r) => <StatusBadge status={r.deployment} /> },
          {
            key: 'actions',
            header: <span className="sr-only">Actions</span>,
            className: 'text-right',
            render: (r) => (
              <div className="flex justify-end gap-0.5">
                <IconButton size="sm" label="View details" icon={Eye} onClick={() => setDetails(r)} />
                {r.deployment === 'selected' ? (
                  <IconButton
                    size="sm"
                    label="Deactivate"
                    icon={PowerOff}
                    onClick={() => {
                      modelService.deactivate(r.id)
                      toast.info('Model deactivated')
                    }}
                  />
                ) : (
                  <IconButton
                    size="sm"
                    label="Select for future deployment"
                    icon={Rocket}
                    onClick={() => {
                      modelService.select(r.id)
                      toast.success(`“${r.name}” selected for future deployment. Nothing has been deployed.`)
                    }}
                  />
                )}
                <IconButton size="sm" label="Configure inference endpoint" icon={Link2} onClick={() => setEndpoint({ id: r.id, value: r.endpoint || '' })} />
                <IconButton size="sm" label="Delete" icon={Trash2} onClick={() => setDel(r)} />
              </div>
            ),
          },
        ]}
      />

      <Modal
        open={reg}
        onClose={() => setReg(false)}
        title="Upload model"
        description="Only metadata (name, size, type) is stored. The file contents are not read."
        footer={
          <>
            <Button onClick={() => setReg(false)}>Cancel</Button>
            <Button variant="accent" disabled={!form.file} onClick={register}>
              Register model
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <FileDrop accept={MODEL_EXTS.map((e) => '.' + e).join(',')} file={form.file} onFile={(file) => setForm((f) => ({ ...f, file, name: f.name || file.name.replace(/\.[^.]+$/, '') }))} hint={MODEL_EXTS.map((e) => '.' + e).join(' ')} />
          <div className="grid grid-cols-2 gap-3">
            <Field label="Model name">{(id) => <Input id={id} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />}</Field>
            <Field label="Version">{(id) => <Input id={id} value={form.version} onChange={(e) => setForm({ ...form, version: e.target.value })} />}</Field>
          </div>
          <Field label="Model type">
            {(id) => (
              <Select id={id} value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                {TYPES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </Select>
            )}
          </Field>
          <Field label="Description">{(id) => <Textarea id={id} rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />}</Field>
        </div>
      </Modal>

      <Modal open={!!details} onClose={() => setDetails(null)} title={details?.name} size="md">
        {details && (
          <dl className="grid grid-cols-[140px_1fr] gap-y-2.5 text-sm">
            <dt className="text-muted">Type</dt>
            <dd>{details.type}</dd>
            <dt className="text-muted">Version</dt>
            <dd>{details.version}</dd>
            <dt className="text-muted">File</dt>
            <dd>
              {details.ext} · {formatBytes(details.size)}
            </dd>
            <dt className="text-muted">Uploaded</dt>
            <dd>{formatDateTime(details.uploadedAt)}</dd>
            <dt className="text-muted">Validation</dt>
            <dd>
              <StatusBadge status={details.validation} />
            </dd>
            <dt className="text-muted">Deployment</dt>
            <dd>
              <StatusBadge status={details.deployment} />
            </dd>
            <dt className="text-muted">Inference endpoint</dt>
            <dd className="break-all">{details.endpoint || <Badge>Not configured</Badge>}</dd>
            <dt className="text-muted">Description</dt>
            <dd>{details.description || '—'}</dd>
          </dl>
        )}
      </Modal>

      <Modal
        open={!!endpoint}
        onClose={() => setEndpoint(null)}
        title="Configure inference endpoint"
        description="URL of the backend service that will host this model. It is saved for future integration and not called in demo mode."
        size="sm"
        footer={
          <>
            <Button onClick={() => setEndpoint(null)}>Cancel</Button>
            <Button
              variant="accent"
              disabled={endpoint?.value && !/^https?:\/\/\S+$/.test(endpoint.value)}
              onClick={() => {
                modelService.setEndpoint(endpoint.id, endpoint.value.trim())
                toast.success('Endpoint saved')
                setEndpoint(null)
              }}
            >
              Save
            </Button>
          </>
        }
      >
        {endpoint && <Input value={endpoint.value} placeholder="https://inference.example.com/v1/predict" onChange={(e) => setEndpoint({ ...endpoint, value: e.target.value })} aria-label="Endpoint URL" />}
      </Modal>

      <ConfirmDialog
        open={!!del}
        onClose={() => setDel(null)}
        title="Delete model?"
        description={`“${del?.name}” will be removed from the registry.`}
        onConfirm={() => {
          modelService.remove(del.id)
          toast.success('Model deleted')
        }}
      />
    </>
  )
}
