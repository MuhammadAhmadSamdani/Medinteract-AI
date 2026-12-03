import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, MessageSquareText, SquarePen } from 'lucide-react'
import { Modal, EmptyState } from '../ui'
import { useHistory } from '../../context/HistoryContext'
import { useUI } from '../../context/UIContext'
import { formatDate } from '../../utils'

const searchableText = (c) =>
  [
    c.title,
    ...c.messages.map((m) => m.text || m.content || ''),
    ...c.messages.flatMap((m) => m.analysis?.medicines?.map((x) => `${x.originalName} ${x.generic || ''}`) || []),
  ]
    .join(' ')
    .toLowerCase()

export function SearchHistoryModal() {
  const { searchOpen, setSearchOpen, setMobileSidebar } = useUI()
  const { conversations } = useHistory()
  const [q, setQ] = useState('')
  const navigate = useNavigate()

  const results = useMemo(() => {
    const term = q.trim().toLowerCase()
    const list = [...conversations].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    return term ? list.filter((c) => searchableText(c).includes(term)) : list.slice(0, 12)
  }, [q, conversations])

  const go = (path) => {
    navigate(path)
    setSearchOpen(false)
    setMobileSidebar(false)
    setQ('')
  }

  return (
    <Modal open={searchOpen} onClose={() => setSearchOpen(false)} size="lg" hideClose className="overflow-hidden">
      <div className="-mx-5 -mt-2 flex items-center gap-2 border-b border-line px-5 pb-3">
        <Search className="size-4 text-faint" />
        <input
          autoFocus
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search analyses, medicines…"
          aria-label="Search history"
          className="h-9 flex-1 bg-transparent text-sm outline-none placeholder:text-faint"
        />
        <kbd className="rounded border border-line px-1.5 text-[11px] text-faint">Esc</kbd>
      </div>
      <div className="-mx-2 mt-2 min-h-[280px]">
        <button onClick={() => go('/')} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm hover:bg-hover">
          <SquarePen className="size-4" /> New analysis
        </button>
        {results.length === 0 ? (
          <EmptyState icon={Search} title="No matching analyses">
            Try a medicine name or part of a title.
          </EmptyState>
        ) : (
          results.map((c) => (
            <button key={c.id} onClick={() => go(`/c/${c.id}`)} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm hover:bg-hover">
              <MessageSquareText className="size-4 shrink-0 text-muted" />
              <span className="flex-1 truncate">{c.title}</span>
              <span className="text-xs text-faint">{formatDate(c.updatedAt)}</span>
            </button>
          ))
        )}
      </div>
    </Modal>
  )
}
