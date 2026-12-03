// User-verification step: edit, remove or add medicines before checking interactions.
import { useState } from 'react'
import { Plus, Trash2, CheckCheck, Info } from 'lucide-react'
import { Button, IconButton, Badge } from '../ui'
import { buildMedicine } from '../../services/medicineMappingService'
import { cn } from '../../utils'

const UNITS = ['', 'mg', 'g', 'mcg', 'ml', 'IU', 'units', '%']
const FIELDS = [
  { key: 'strength', label: 'Strength', placeholder: 'e.g. 500', w: 'col-span-1' },
  { key: 'unit', label: 'Unit', select: UNITS, w: 'col-span-1' },
  { key: 'dose', label: 'Prescribed dose', placeholder: 'e.g. 1 tablet', w: 'col-span-2 sm:col-span-1' },
  { key: 'frequency', label: 'Frequency', placeholder: 'e.g. Twice daily', w: 'col-span-2 sm:col-span-1' },
  { key: 'route', label: 'Route', placeholder: 'e.g. Oral', w: 'col-span-1' },
  { key: 'duration', label: 'Duration', placeholder: 'e.g. 7 days', w: 'col-span-1' },
  { key: 'instructions', label: 'Additional instructions', placeholder: 'e.g. After meals', w: 'col-span-2 sm:col-span-3' },
]

const statusBadge = (m) =>
  m.mapping?.status === 'matched' ? (
    <Badge tone="accent">Mapped to {m.generic}</Badge>
  ) : m.mapping?.status === 'generic-entered' ? (
    <Badge tone="blue">Generic name · {m.generic}</Badge>
  ) : (
    <Badge tone="amber">Not in database · requires verification</Badge>
  )

const inputCls = 'h-8 w-full rounded-md border border-line bg-surface px-2 text-[13px] outline-none placeholder:text-faint focus:border-accent focus:ring-2 focus:ring-accent/20'

export function MedicineReview({ initial, onConfirm, busy, confirmLabel = 'Confirm & check interactions' }) {
  const [meds, setMeds] = useState(() => initial.map((m) => ({ ...m, _origName: m.originalName })))
  const set = (id, key, value) => setMeds((list) => list.map((m) => (m.id === id ? { ...m, [key]: value === '' ? null : value, edited: true } : m)))
  const valid = meds.filter((m) => m.originalName?.trim())

  return (
    <div className="rounded-2xl border border-line bg-surface">
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-line px-4 py-3">
        <div>
          <h3 className="text-sm font-semibold">Verify identified medicines</h3>
          <p className="mt-0.5 text-xs text-muted">Correct names and dosage details, remove anything incorrect and add missing medicines. Empty fields are shown as “Not identified”.</p>
        </div>
        <Badge>{valid.length} medicine{valid.length === 1 ? '' : 's'}</Badge>
      </div>

      {meds.length === 0 && (
        <div className="flex items-start gap-2 px-4 py-4 text-sm text-muted">
          <Info className="mt-0.5 size-4 shrink-0" />
          No medicines were identified. Add them manually below — the demo database recognises common names such as Panadol, Brufen, Coumadin or Augmentin.
        </div>
      )}

      <ul className="divide-y divide-line">
        {meds.map((m, idx) => (
          <li key={m.id} className="px-4 py-3">
            <div className="mb-2 flex items-center gap-2">
              <span className="text-xs font-medium tabular-nums text-faint">{idx + 1}</span>
              <input
                value={m.originalName || ''}
                onChange={(e) => set(m.id, 'originalName', e.target.value)}
                placeholder="Medicine name (brand or generic)"
                aria-label={`Medicine ${idx + 1} name`}
                className={cn(inputCls, 'h-9 max-w-xs text-sm font-medium')}
              />
              <span className="hidden sm:inline">{m.edited && m.originalName !== m._origName ? <Badge>Will be re-mapped</Badge> : statusBadge(m)}</span>
              <div className="flex-1" />
              <IconButton label="Remove medicine" icon={Trash2} size="sm" onClick={() => setMeds((l) => l.filter((x) => x.id !== m.id))} />
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-6">
              {FIELDS.map((f) => (
                <label key={f.key} className={cn('block', f.w)}>
                  <span className="mb-0.5 block text-[11px] font-medium text-muted">{f.label}</span>
                  {f.select ? (
                    <select value={m[f.key] || ''} onChange={(e) => set(m.id, f.key, e.target.value)} className={inputCls}>
                      {f.select.map((u) => (
                        <option key={u} value={u}>
                          {u || '—'}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input value={m[f.key] || ''} onChange={(e) => set(m.id, f.key, e.target.value)} placeholder={f.placeholder} className={inputCls} />
                  )}
                </label>
              ))}
            </div>
          </li>
        ))}
      </ul>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-4 py-3">
        <Button
          size="sm"
          variant="ghost"
          icon={Plus}
          onClick={() => setMeds((l) => [...l, { ...buildMedicine({ originalName: '', mention: null, source: 'manual' }), edited: true }])}
        >
          Add medicine
        </Button>
        <Button
          size="sm"
          variant="accent"
          icon={CheckCheck}
          disabled={busy || valid.length === 0}
          onClick={() => onConfirm(valid.map(({ edited, _origName, ...m }) => ({ ...m, originalName: m.originalName.trim() })))}
        >
          {confirmLabel}
        </Button>
      </div>
    </div>
  )
}
