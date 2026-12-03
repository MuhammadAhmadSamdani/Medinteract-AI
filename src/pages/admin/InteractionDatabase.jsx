import { useState } from 'react'
import { Plus, Pencil, Trash2, GitCompareArrows } from 'lucide-react'
import { PageHeader, DataTable, StatusBadge } from '../../components/admin/AdminUI'
import { Button, IconButton, Modal, ConfirmDialog, Field, Input, Select, Textarea } from '../../components/ui'
import { SeverityBadge } from '../../components/analysis/SeverityBadge'
import { useCollection } from '../../hooks'
import { interactionsDb, logActivity } from '../../services/dataStore'
import { useToast } from '../../context/ToastContext'
import { uid } from '../../utils'

const EMPTY = { a: '', b: '', severity: 'moderate', type: 'Pharmacodynamic', mechanism: '', description: '', risks: '', precautions: '', reference: '', verification: 'demo' }
const toList = (s) =>
  String(s || '')
    .split(/\n|;/)
    .map((x) => x.trim())
    .filter(Boolean)

export default function InteractionDatabase() {
  const rows = useCollection(interactionsDb)
  const toast = useToast()
  const [edit, setEdit] = useState(null)
  const [del, setDel] = useState(null)

  const save = () => {
    const prev = rows.find((r) => r.id === edit.id) || {}
    const rec = {
      ...prev,
      ...edit,
      id: edit.id || uid('ix'),
      risks: toList(edit.risks),
      precautions: toList(edit.precautions),
      sideEffects: prev.sideEffects || [],
      monitoring: prev.monitoring || [],
      consequences: prev.consequences || edit.description,
      patient: prev.patient || { en: edit.description },
      reference: edit.reference || null,
    }
    interactionsDb.upsert(rec)
    logActivity(`Interaction ${rec.a} + ${rec.b} ${edit.id ? 'updated' : 'added'}`)
    toast.success(edit.id ? 'Interaction updated' : 'Interaction added — used in new analyses')
    setEdit(null)
  }

  const f = (k) => ({ value: edit?.[k] ?? '', onChange: (e) => setEdit({ ...edit, [k]: e.target.value }) })

  return (
    <>
      <PageHeader
        title="Drug Interaction Database"
        description="Demonstration interaction records — the primary evidence source for the mock interaction service. Use generic ingredient names."
        actions={
          <Button variant="primary" icon={Plus} onClick={() => setEdit({ ...EMPTY })}>
            Add interaction
          </Button>
        }
      />
      <DataTable
        rows={rows}
        emptyIcon={GitCompareArrows}
        searchKeys={['a', 'b', 'mechanism', 'description']}
        filter={{ key: 'severity', label: 'Severities', options: ['high', 'moderate', 'low'].map((s) => ({ value: s, label: s[0].toUpperCase() + s.slice(1) })) }}
        columns={[
          { key: 'a', header: 'Medicine A', sortable: true, render: (r) => <span className="font-medium">{r.a}</span> },
          { key: 'b', header: 'Medicine B', sortable: true, render: (r) => <span className="font-medium">{r.b}</span> },
          { key: 'severity', header: 'Severity', sortable: true, render: (r) => <SeverityBadge severity={r.severity} /> },
          { key: 'mechanism', header: 'Mechanism', className: 'min-w-[220px] max-w-[300px]', render: (r) => <span className="line-clamp-2 text-muted">{r.mechanism}</span> },
          { key: 'risks', header: 'Risk', className: 'min-w-[160px]', render: (r) => <span className="line-clamp-2">{(r.risks || []).join(', ')}</span> },
          { key: 'precautions', header: 'Precautions', className: 'min-w-[180px]', render: (r) => <span className="line-clamp-2 text-muted">{(r.precautions || []).join('; ')}</span> },
          { key: 'reference', header: 'Clinical reference', render: (r) => <span className="text-muted">{r.reference || 'None (demo)'}</span> },
          { key: 'verification', header: 'Verification', render: (r) => <StatusBadge status={r.verification} /> },
          {
            key: 'actions',
            header: <span className="sr-only">Actions</span>,
            className: 'text-right',
            render: (r) => (
              <div className="flex justify-end gap-0.5">
                <IconButton size="sm" label="Edit" icon={Pencil} onClick={() => setEdit({ ...r, risks: (r.risks || []).join('\n'), precautions: (r.precautions || []).join('\n') })} />
                <IconButton size="sm" label="Delete" icon={Trash2} onClick={() => setDel(r)} />
              </div>
            ),
          },
        ]}
      />

      <Modal
        open={!!edit}
        onClose={() => setEdit(null)}
        title={edit?.id ? 'Edit interaction' : 'Add interaction'}
        size="lg"
        footer={
          <>
            <Button onClick={() => setEdit(null)}>Cancel</Button>
            <Button variant="accent" disabled={!edit?.a?.trim() || !edit?.b?.trim() || !edit?.description?.trim()} onClick={save}>
              Save
            </Button>
          </>
        }
      >
        {edit && (
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Medicine A (generic)">{(id) => <Input id={id} {...f('a')} placeholder="e.g. Warfarin" />}</Field>
            <Field label="Medicine B (generic)">{(id) => <Input id={id} {...f('b')} placeholder="e.g. Aspirin" />}</Field>
            <Field label="Severity">
              {(id) => (
                <Select id={id} {...f('severity')}>
                  <option value="high">High</option>
                  <option value="moderate">Moderate</option>
                  <option value="low">Low</option>
                </Select>
              )}
            </Field>
            <Field label="Interaction type">
              {(id) => (
                <Select id={id} {...f('type')}>
                  <option>Pharmacodynamic</option>
                  <option>Pharmacokinetic</option>
                  <option>Pharmacokinetic / Pharmacodynamic</option>
                </Select>
              )}
            </Field>
            <Field label="Interaction mechanism" className="sm:col-span-2">
              {(id) => <Textarea id={id} rows={2} {...f('mechanism')} />}
            </Field>
            <Field label="Risk description" className="sm:col-span-2">
              {(id) => <Textarea id={id} rows={2} {...f('description')} />}
            </Field>
            <Field label="Risks" hint="One per line">
              {(id) => <Textarea id={id} rows={3} {...f('risks')} />}
            </Field>
            <Field label="Precautions" hint="One per line">
              {(id) => <Textarea id={id} rows={3} {...f('precautions')} />}
            </Field>
            <Field label="Clinical reference">{(id) => <Input id={id} {...f('reference')} />}</Field>
            <Field label="Verification status">
              {(id) => (
                <Select id={id} {...f('verification')}>
                  <option value="demo">Demo · unverified</option>
                  <option value="unverified">Unverified</option>
                  <option value="verified">Verified</option>
                </Select>
              )}
            </Field>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={!!del}
        onClose={() => setDel(null)}
        title="Delete interaction record?"
        description={`${del?.a} + ${del?.b} will no longer be reported by the demo interaction service.`}
        onConfirm={() => {
          interactionsDb.remove(del.id)
          logActivity(`Interaction ${del.a} + ${del.b} deleted`)
          toast.success('Interaction deleted')
        }}
      />
    </>
  )
}
