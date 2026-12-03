import { useState } from 'react'
import { Upload, Eye, Pencil, Trash2, Database } from 'lucide-react'
import { PageHeader, DataTable, StatusBadge, FileDrop } from '../../components/admin/AdminUI'
import { Button, IconButton, Modal, ConfirmDialog, Field, Input, Select, Spinner } from '../../components/ui'
import { useCollection } from '../../hooks'
import { datasetsDb } from '../../services/dataStore'
import { datasetService, DATASET_EXTS } from '../../services/adminServices'
import { useToast } from '../../context/ToastContext'
import { formatBytes, formatDate } from '../../utils'

const CATEGORIES = ['Drug interactions', 'Medicine mapping', 'OCR training', 'Prescription NER', 'Reference documents']

export default function Datasets() {
  const rows = useCollection(datasetsDb)
  const toast = useToast()
  const [upload, setUpload] = useState(false)
  const [form, setForm] = useState({ file: null, category: CATEGORIES[0], version: '1.0' })
  const [saving, setSaving] = useState(false)
  const [preview, setPreview] = useState(null) // {rec, text}
  const [rename, setRename] = useState(null)
  const [del, setDel] = useState(null)

  const doUpload = async () => {
    setSaving(true)
    try {
      const rec = await datasetService.upload(form.file, form)
      toast.success(`Dataset “${rec.name}” uploaded. Validation: ${rec.validation}. No training was started.`)
      setUpload(false)
      setForm({ file: null, category: CATEGORIES[0], version: '1.0' })
    } catch (e) {
      toast.error(e.message)
    } finally {
      setSaving(false)
    }
  }

  const openPreview = async (rec) => {
    setPreview({ rec, text: null })
    const text = rec.hasFile ? await datasetService.preview(rec.id) : null
    setPreview({ rec, text: text ?? '' })
  }

  return (
    <>
      <PageHeader
        title="Dataset Management"
        description="Upload training and reference datasets. Uploading a dataset does not train a model — training requires a separate backend."
        actions={
          <Button variant="primary" icon={Upload} onClick={() => setUpload(true)}>
            Upload dataset
          </Button>
        }
      />
      <DataTable
        rows={rows}
        emptyIcon={Database}
        emptyTitle="No datasets"
        searchKeys={['name', 'category', 'fileType']}
        filter={{ key: 'category', label: 'Categories', options: CATEGORIES.map((c) => ({ value: c, label: c })) }}
        columns={[
          { key: 'name', header: 'Dataset name', sortable: true, render: (r) => <span className="font-medium">{r.name}</span> },
          { key: 'fileType', header: 'Type', sortable: true },
          { key: 'size', header: 'Size', sortable: true, render: (r) => formatBytes(r.size) },
          { key: 'uploadedAt', header: 'Uploaded', sortable: true, render: (r) => formatDate(r.uploadedAt) },
          { key: 'category', header: 'Category' },
          { key: 'validation', header: 'Validation', render: (r) => <StatusBadge status={r.validation} /> },
          { key: 'version', header: 'Version' },
          {
            key: 'actions',
            header: <span className="sr-only">Actions</span>,
            className: 'text-right',
            render: (r) => (
              <div className="flex justify-end gap-0.5">
                <IconButton size="sm" label="Preview" icon={Eye} onClick={() => openPreview(r)} />
                <IconButton size="sm" label="Rename" icon={Pencil} onClick={() => setRename({ id: r.id, name: r.name })} />
                <IconButton size="sm" label="Delete" icon={Trash2} onClick={() => setDel(r)} />
              </div>
            ),
          },
        ]}
      />

      <Modal
        open={upload}
        onClose={() => setUpload(false)}
        title="Upload dataset"
        description="Stored locally for demonstration. CSV, JSON, JSONL and TXT files under 5 MB can be previewed."
        footer={
          <>
            <Button onClick={() => setUpload(false)}>Cancel</Button>
            <Button variant="accent" disabled={!form.file || saving} onClick={doUpload}>
              {saving && <Spinner />} Upload
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <FileDrop accept={DATASET_EXTS.map((e) => '.' + e).join(',')} file={form.file} onFile={(file) => setForm((f) => ({ ...f, file }))} hint={`${DATASET_EXTS.join(', ').toUpperCase()} · up to 50 MB`} />
          <div className="grid grid-cols-2 gap-3">
            <Field label="Category">
              {(id) => (
                <Select id={id} value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}>
                  {CATEGORIES.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </Select>
              )}
            </Field>
            <Field label="Version">{(id) => <Input id={id} value={form.version} onChange={(e) => setForm((f) => ({ ...f, version: e.target.value }))} />}</Field>
          </div>
        </div>
      </Modal>

      <Modal open={!!preview} onClose={() => setPreview(null)} title={preview?.rec.name} description={preview && `${preview.rec.fileType} · ${formatBytes(preview.rec.size)} · first 20 lines`} size="lg">
        {preview?.text === null ? (
          <div className="flex justify-center py-8">
            <Spinner />
          </div>
        ) : preview?.text ? (
          <pre className="scroll-thin max-h-[50vh] overflow-auto rounded-lg bg-subtle p-3 font-mono text-xs leading-relaxed">{preview.text}</pre>
        ) : (
          <p className="text-sm text-muted">Preview is not available for this dataset (binary format, large file, or demo record without stored content).</p>
        )}
      </Modal>

      <Modal
        open={!!rename}
        onClose={() => setRename(null)}
        title="Rename dataset"
        size="sm"
        footer={
          <>
            <Button onClick={() => setRename(null)}>Cancel</Button>
            <Button
              variant="accent"
              disabled={!rename?.name.trim()}
              onClick={() => {
                datasetService.rename(rename.id, rename.name.trim())
                toast.success('Dataset renamed')
                setRename(null)
              }}
            >
              Save
            </Button>
          </>
        }
      >
        {rename && <Input value={rename.name} onChange={(e) => setRename({ ...rename, name: e.target.value })} aria-label="Dataset name" />}
      </Modal>

      <ConfirmDialog
        open={!!del}
        onClose={() => setDel(null)}
        title="Delete dataset?"
        description={`“${del?.name}” will be removed from this browser.`}
        onConfirm={async () => {
          await datasetService.remove(del.id)
          toast.success('Dataset deleted')
        }}
      />
    </>
  )
}
