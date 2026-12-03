import { useMemo, useRef, useState } from 'react'
import { Search, UploadCloud, ChevronUp, ChevronDown } from 'lucide-react'
import { Input, Select, EmptyState, Badge } from '../ui'
import { formatBytes, cn } from '../../utils'

export function PageHeader({ title, description, actions }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  )
}

export function StatCard({ label, value, hint, icon: Icon }) {
  return (
    <div className="rounded-xl border border-line bg-surface p-4">
      <div className="flex items-center justify-between text-xs font-medium text-muted">
        {label}
        {Icon && <Icon className="size-4 text-faint" />}
      </div>
      <div className="mt-1.5 truncate text-2xl font-semibold tabular-nums tracking-tight">{value}</div>
      {hint && <div className="mt-0.5 truncate text-xs text-faint">{hint}</div>}
    </div>
  )
}

export function Panel({ title, actions, children, className }) {
  return (
    <section className={cn('rounded-xl border border-line bg-surface', className)}>
      {title && (
        <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-3">
          <h2 className="text-sm font-semibold">{title}</h2>
          {actions}
        </div>
      )}
      <div className="p-4">{children}</div>
    </section>
  )
}

/**
 * Searchable, filterable, sortable admin table.
 * columns: [{ key, header, render?, sortable?, className? }]
 */
export function DataTable({ rows, columns, searchKeys = [], filter, emptyTitle = 'No records', emptyIcon, actions, pageSize = 10 }) {
  const [q, setQ] = useState('')
  const [f, setF] = useState('all')
  const [sort, setSort] = useState(null)
  const [page, setPage] = useState(0)

  const filtered = useMemo(() => {
    let list = rows
    const term = q.trim().toLowerCase()
    if (term) list = list.filter((r) => searchKeys.some((k) => String(typeof k === 'function' ? k(r) : r[k] ?? '').toLowerCase().includes(term)))
    if (filter && f !== 'all') list = list.filter((r) => String(r[filter.key]) === f)
    if (sort) {
      list = [...list].sort((a, b) => {
        const x = a[sort.key] ?? ''
        const y = b[sort.key] ?? ''
        return (typeof x === 'number' ? x - y : String(x).localeCompare(String(y))) * (sort.dir === 'asc' ? 1 : -1)
      })
    }
    return list
  }, [rows, q, f, filter, sort, searchKeys])

  const pages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const current = Math.min(page, pages - 1)
  const visible = filtered.slice(current * pageSize, current * pageSize + pageSize)

  return (
    <div className="rounded-xl border border-line bg-surface">
      <div className="flex flex-wrap items-center gap-2 border-b border-line p-3">
        <div className="relative min-w-[200px] flex-1">
          <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-faint" />
          <Input
            value={q}
            onChange={(e) => {
              setQ(e.target.value)
              setPage(0)
            }}
            placeholder="Search…"
            aria-label="Search table"
            className="pl-8"
          />
        </div>
        {filter && (
          <Select
            value={f}
            onChange={(e) => {
              setF(e.target.value)
              setPage(0)
            }}
            className="w-auto min-w-[160px]"
            aria-label={filter.label}
          >
            <option value="all">All {filter.label.toLowerCase()}</option>
            {filter.options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </Select>
        )}
        {actions}
      </div>
      {filtered.length === 0 ? (
        <EmptyState icon={emptyIcon} title={emptyTitle}>
          {q || f !== 'all' ? 'Try a different search or filter.' : null}
        </EmptyState>
      ) : (
        <div className="scroll-thin overflow-x-auto">
          <table className="w-full text-left text-[13px]">
            <thead className="text-xs text-muted">
              <tr className="border-b border-line">
                {columns.map((c) => (
                  <th key={c.key} scope="col" className={cn('whitespace-nowrap px-3 py-2.5 font-medium', c.className)}>
                    {c.sortable ? (
                      <button
                        className="inline-flex items-center gap-1 hover:text-fg"
                        onClick={() => setSort((s) => (s?.key === c.key ? { key: c.key, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key: c.key, dir: 'asc' }))}
                      >
                        {c.header}
                        {sort?.key === c.key && (sort.dir === 'asc' ? <ChevronUp className="size-3" /> : <ChevronDown className="size-3" />)}
                      </button>
                    ) : (
                      c.header
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {visible.map((r) => (
                <tr key={r.id} className="hover:bg-subtle/50">
                  {columns.map((c) => (
                    <td key={c.key} className={cn('px-3 py-2.5 align-middle', c.className)}>
                      {c.render ? c.render(r) : (r[c.key] ?? '—')}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {filtered.length > pageSize && (
        <div className="flex items-center justify-between border-t border-line px-3 py-2 text-xs text-muted">
          <span>
            {current * pageSize + 1}–{Math.min(filtered.length, (current + 1) * pageSize)} of {filtered.length}
          </span>
          <div className="flex gap-1">
            <button disabled={current === 0} onClick={() => setPage(current - 1)} className="rounded-md px-2 py-1 hover:bg-hover disabled:opacity-40">
              Previous
            </button>
            <button disabled={current >= pages - 1} onClick={() => setPage(current + 1)} className="rounded-md px-2 py-1 hover:bg-hover disabled:opacity-40">
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

const STATUS_TONES = {
  valid: 'accent',
  verified: 'accent',
  selected: 'accent',
  active: 'accent',
  pending: 'amber',
  demo: 'amber',
  'metadata-only': 'blue',
  invalid: 'red',
  unverified: 'neutral',
  inactive: 'neutral',
}
const STATUS_LABELS = { 'metadata-only': 'Metadata only', selected: 'Selected for deployment', demo: 'Demo · unverified' }

export const StatusBadge = ({ status }) => <Badge tone={STATUS_TONES[status] || 'neutral'}>{STATUS_LABELS[status] || status?.[0]?.toUpperCase() + status?.slice(1)}</Badge>

/** Drag & drop file picker used by upload dialogs. */
export function FileDrop({ accept, file, onFile, hint }) {
  const input = useRef(null)
  const [over, setOver] = useState(false)
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => input.current.click()}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && input.current.click()}
      onDragOver={(e) => {
        e.preventDefault()
        setOver(true)
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault()
        setOver(false)
        if (e.dataTransfer.files[0]) onFile(e.dataTransfer.files[0])
      }}
      className={cn(
        'flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed px-4 py-7 text-center transition-colors',
        over ? 'border-accent bg-accent-soft' : 'border-line hover:bg-subtle',
      )}
    >
      <input
        ref={input}
        type="file"
        accept={accept}
        hidden
        onChange={(e) => {
          if (e.target.files[0]) onFile(e.target.files[0])
          e.target.value = ''
        }}
      />
      <UploadCloud className="size-6 text-faint" />
      {file ? (
        <>
          <span className="text-sm font-medium">{file.name}</span>
          <span className="text-xs text-muted">{formatBytes(file.size)} · click to change</span>
        </>
      ) : (
        <>
          <span className="text-sm font-medium">Drop a file here or click to browse</span>
          <span className="text-xs text-muted">{hint}</span>
        </>
      )}
    </div>
  )
}
