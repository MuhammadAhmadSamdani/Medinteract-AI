import { Badge } from '../ui'
import { cn, isMissing } from '../../utils'

export const Missing = ({ label = 'Not identified' }) => <span className="italic text-amber-700 dark:text-amber-400/90">{label}</span>

export const Val = ({ v, fallback }) => (isMissing(v) ? <Missing label={fallback} /> : <>{v}</>)

export const strengthText = (m) => (m.strength ? `${m.strength} ${m.unit || ''}`.trim() : null)

/** Detailed read-only medicine table (Doctor View). */
export function MedicineTable({ medicines }) {
  const cols = [
    ['Medicine (as written)', (m) => <span className="font-medium">{m.originalName}</span>],
    ['Brand', (m) => <Val v={m.brand} fallback={m.mapping?.status === 'generic-entered' ? 'Generic entered' : 'Requires verification'} />],
    ['Generic', (m) => <Val v={m.generic} fallback="Requires verification" />],
    ['Active ingredient(s)', (m) => <Val v={m.ingredients?.join(' + ')} fallback="Requires verification" />],
    ['Strength', (m) => <Val v={strengthText(m)} />],
    ['Prescribed dose', (m) => <Val v={m.dose} />],
    ['Frequency', (m) => <Val v={m.frequency} />],
    ['Route', (m) => <Val v={m.route} />],
    ['Duration', (m) => <Val v={m.duration} />],
    ['Category', (m) => <Val v={m.category} fallback="Requires verification" />],
    ['Confidence', (m) => (m.confidence != null ? `${Math.round(m.confidence * 100)}%` : <span className="text-faint">N/A (mock)</span>)],
    ['Instructions', (m) => <Val v={m.instructions} fallback="None noted" />],
  ]
  return (
    <div className="scroll-thin overflow-x-auto rounded-xl border border-line">
      <table className="w-full min-w-[1100px] text-left text-[13px]">
        <thead className="bg-subtle text-xs text-muted">
          <tr>
            {cols.map(([h]) => (
              <th key={h} scope="col" className="whitespace-nowrap px-3 py-2 font-medium">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {medicines.map((m) => (
            <tr key={m.id} className="align-top">
              {cols.map(([h, render]) => (
                <td key={h} className={cn('px-3 py-2.5', h === 'Instructions' ? 'min-w-[180px]' : 'whitespace-nowrap')}>
                  {render(m)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

const MAPPING_STATUS = {
  matched: <Badge tone="accent">Matched</Badge>,
  'generic-entered': <Badge tone="blue">Generic entered</Badge>,
  unmapped: <Badge tone="amber">Not found</Badge>,
}
const VERIFICATION = {
  verified: <Badge tone="accent">Verified</Badge>,
  'demo-unverified': <Badge>Sample data · unverified</Badge>,
  'requires-verification': <Badge tone="amber">Requires verification</Badge>,
}

/** Brand-to-generic mapping table. */
export function MappingTable({ medicines }) {
  return (
    <div className="scroll-thin overflow-x-auto rounded-xl border border-line">
      <table className="w-full min-w-[760px] text-left text-[13px]">
        <thead className="bg-subtle text-xs text-muted">
          <tr>
            {['Extracted name', 'Matched brand', 'Generic name', 'Active ingredients', 'Reference strength', 'Mapping', 'Verification'].map((h) => (
              <th key={h} scope="col" className="whitespace-nowrap px-3 py-2 font-medium">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {medicines.map((m) => (
            <tr key={m.id}>
              <td className="px-3 py-2.5 font-medium">{m.originalName}</td>
              <td className="px-3 py-2.5">
                <Val v={m.mapping?.matchedBrand} fallback="—" />
              </td>
              <td className="px-3 py-2.5">
                <Val v={m.generic} fallback="Requires verification" />
              </td>
              <td className="px-3 py-2.5">
                {m.ingredients?.length ? (
                  <div className="flex flex-wrap gap-1">
                    {m.ingredients.map((i) => (
                      <Badge key={i}>{i}</Badge>
                    ))}
                  </div>
                ) : (
                  <Missing label="Requires verification" />
                )}
              </td>
              <td className="px-3 py-2.5 text-muted">{m.mapping?.referenceStrength || '—'}</td>
              <td className="px-3 py-2.5">{MAPPING_STATUS[m.mapping?.status] || MAPPING_STATUS.unmapped}</td>
              <td className="px-3 py-2.5">{VERIFICATION[m.mapping?.verification] || VERIFICATION['requires-verification']}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
