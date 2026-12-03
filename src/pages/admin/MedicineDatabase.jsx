import { useState } from 'react'
import { Plus, Pencil, Trash2, Pill } from 'lucide-react'
import { PageHeader, DataTable, StatusBadge } from '../../components/admin/AdminUI'
import { Button, IconButton, Modal, ConfirmDialog, Field, Input, Select } from '../../components/ui'
import { useCollection } from '../../hooks'
import { medicinesDb, logActivity } from '../../services/dataStore'
import { useToast } from '../../context/ToastContext'
import { uid } from '../../utils'

const EMPTY = { brand: '', generic: '', ingredients: '', strength: '', unit: 'mg', form: 'Tablet', category: '', manufacturer: '', reference: '', verification: 'demo' }

export default function MedicineDatabase() {
  const rows = useCollection(medicinesDb)
  const toast = useToast()
  const [edit, setEdit] = useState(null)
  const [del, setDel] = useState(null)

  const save = () => {
    const rec = {
      ...edit,
      id: edit.id || uid('med'),
      ingredients: String(edit.ingredients)
        .split(/[,+]/)
        .map((s) => s.trim())
        .filter(Boolean),
      reference: edit.reference || null,
      aliases: edit.aliases || [],
    }
    medicinesDb.upsert(rec)
    logActivity(`Medicine record “${rec.brand}” ${edit.id ? 'updated' : 'added'}`)
    toast.success(edit.id ? 'Medicine updated' : 'Medicine added — it will be recognised in new analyses')
    setEdit(null)
  }

  const f = (k) => ({ value: edit?.[k] ?? '', onChange: (e) => setEdit({ ...edit, [k]: e.target.value }) })

  return (
    <>
      <PageHeader
        title="Medicine Database"
        description="Demonstration brand-to-generic records used by the mock mapping service."
        actions={
          <Button variant="primary" icon={Plus} onClick={() => setEdit({ ...EMPTY })}>
            Add medicine
          </Button>
        }
      />
      <DataTable
        rows={rows}
        emptyIcon={Pill}
        searchKeys={['brand', 'generic', 'category', (r) => r.ingredients?.join(' ')]}
        filter={{ key: 'verification', label: 'Verification states', options: [{ value: 'demo', label: 'Demo · unverified' }, { value: 'verified', label: 'Verified' }, { value: 'unverified', label: 'Unverified' }] }}
        columns={[
          { key: 'brand', header: 'Brand name', sortable: true, render: (r) => <span className="font-medium">{r.brand}</span> },
          { key: 'generic', header: 'Generic name', sortable: true },
          { key: 'ingredients', header: 'Active ingredient', render: (r) => r.ingredients?.join(' + ') },
          { key: 'strength', header: 'Strength' },
          { key: 'unit', header: 'Unit' },
          { key: 'manufacturer', header: 'Manufacturer', render: (r) => <span className="text-muted">{r.manufacturer || '—'}</span> },
          { key: 'reference', header: 'Reference source', render: (r) => <span className="text-muted">{r.reference || 'None (demo)'}</span> },
          { key: 'verification', header: 'Verification', render: (r) => <StatusBadge status={r.verification} /> },
          {
            key: 'actions',
            header: <span className="sr-only">Actions</span>,
            className: 'text-right',
            render: (r) => (
              <div className="flex justify-end gap-0.5">
                <IconButton size="sm" label="Edit" icon={Pencil} onClick={() => setEdit({ ...r, ingredients: r.ingredients?.join(', ') })} />
                <IconButton size="sm" label="Delete" icon={Trash2} onClick={() => setDel(r)} />
              </div>
            ),
          },
        ]}
      />

      <Modal
        open={!!edit}
        onClose={() => setEdit(null)}
        title={edit?.id ? 'Edit medicine' : 'Add medicine'}
        size="lg"
        footer={
          <>
            <Button onClick={() => setEdit(null)}>Cancel</Button>
            <Button variant="accent" disabled={!edit?.brand?.trim() || !edit?.generic?.trim()} onClick={save}>
              Save
            </Button>
          </>
        }
      >
        {edit && (
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Brand name">{(id) => <Input id={id} {...f('brand')} />}</Field>
            <Field label="Generic name">{(id) => <Input id={id} {...f('generic')} />}</Field>
            <Field label="Active ingredient(s)" hint="Separate multiple ingredients with commas" className="sm:col-span-2">
              {(id) => <Input id={id} {...f('ingredients')} />}
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Strength">{(id) => <Input id={id} {...f('strength')} />}</Field>
              <Field label="Unit">
                {(id) => (
                  <Select id={id} {...f('unit')}>
                    {['mg', 'g', 'mcg', 'ml', 'IU', 'units', '%'].map((u) => (
                      <option key={u}>{u}</option>
                    ))}
                  </Select>
                )}
              </Field>
            </div>
            <Field label="Category">{(id) => <Input id={id} {...f('category')} />}</Field>
            <Field label="Manufacturer">{(id) => <Input id={id} {...f('manufacturer')} />}</Field>
            <Field label="Reference source">{(id) => <Input id={id} {...f('reference')} placeholder="e.g. national formulary entry" />}</Field>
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
        title="Delete medicine record?"
        description={`“${del?.brand}” will no longer be recognised by the demo mapping service.`}
        onConfirm={() => {
          medicinesDb.remove(del.id)
          logActivity(`Medicine record “${del.brand}” deleted`)
          toast.success('Medicine deleted')
        }}
      />
    </>
  )
}
