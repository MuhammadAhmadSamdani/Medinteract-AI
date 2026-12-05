import { useEffect, useRef, useState } from 'react'
import { NavLink, useNavigate, useMatch } from 'react-router-dom'
import { FileText, MoreHorizontal, Pencil, Pin, PinOff, Download, Trash2 } from 'lucide-react'
import { Dropdown, MenuItem, MenuSeparator, ConfirmDialog } from '../ui'
import { useHistory } from '../../context/HistoryContext'
import { useToast } from '../../context/ToastContext'
import { useUI } from '../../context/UIContext'
import { downloadPdfReport } from '../../services/reportService'
import { cn } from '../../utils'

export function HistoryItem({ conv }) {
  const { rename, togglePin, remove } = useHistory()
  const { setMobileSidebar } = useUI()
  const toast = useToast()
  const navigate = useNavigate()
  const activeId = useMatch('/c/:id')?.params.id
  const [editing, setEditing] = useState(false)
  const [title, setTitle] = useState(conv.title)
  const [confirm, setConfirm] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const input = useRef(null)

  useEffect(() => {
    if (editing) input.current?.select()
  }, [editing])

  const commit = () => {
    const t = title.trim()
    if (t && t !== conv.title) {
      rename(conv.id, t)
      toast.success('Analysis renamed')
    } else setTitle(conv.title)
    setEditing(false)
  }

  if (editing)
    return (
      <div className="px-1">
        <input
          ref={input}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === 'Enter') commit()
            if (e.key === 'Escape') {
              setTitle(conv.title)
              setEditing(false)
            }
          }}
          aria-label="Rename analysis"
          className="h-9 w-full rounded-lg border border-accent bg-surface px-2.5 text-sm outline-none ring-2 ring-accent/20"
        />
      </div>
    )

  return (
    <>
      <div className={cn('group relative flex items-center rounded-lg', (activeId === conv.id || menuOpen) && 'bg-hover')}>
        <NavLink
          to={`/c/${conv.id}`}
          onClick={() => setMobileSidebar(false)}
          className={({ isActive }) =>
            cn('flex h-9 min-w-0 flex-1 items-center gap-1.5 rounded-lg pl-2.5 pr-8 text-sm transition-colors hover:bg-hover', isActive ? 'text-fg' : 'text-fg/90')
          }
          title={conv.title}
        >
          {conv.pinned ? <Pin className="size-3.5 shrink-0 text-faint" /> : <FileText className="size-3.5 shrink-0 text-faint" />}
          <span className="truncate">{conv.title}</span>
        </NavLink>
        <div className={cn('absolute right-1 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100', (menuOpen || activeId === conv.id) && 'opacity-100')}>
          <Dropdown
            align="end"
            open={menuOpen}
            onOpenChange={setMenuOpen}
            trigger={({ toggle, open }) => (
              <button
                onClick={toggle}
                aria-label={`Options for ${conv.title}`}
                aria-expanded={open}
                className="flex size-7 items-center justify-center rounded-md text-muted hover:text-fg"
              >
                <MoreHorizontal className="size-4" />
              </button>
            )}
          >
            <MenuItem icon={Pencil} onClick={() => setEditing(true)}>
              Rename
            </MenuItem>
            <MenuItem icon={conv.pinned ? PinOff : Pin} onClick={() => togglePin(conv.id)}>
              {conv.pinned ? 'Unpin' : 'Pin'}
            </MenuItem>
            <MenuItem
              icon={Download}
              onClick={async () => {
                try {
                  await downloadPdfReport(conv)
                } catch (e) {
                  toast.error(e.message)
                }
              }}
            >
              Download Report
            </MenuItem>
            <MenuSeparator />
            <MenuItem icon={Trash2} danger onClick={() => setConfirm(true)}>
              Delete
            </MenuItem>
          </Dropdown>
        </div>
      </div>
      <ConfirmDialog
        open={confirm}
        onClose={() => setConfirm(false)}
        title="Delete analysis?"
        description={`“${conv.title}” and its uploaded files will be permanently removed from this browser.`}
        onConfirm={async () => {
          await remove(conv.id)
          toast.success('Analysis deleted')
          if (activeId === conv.id) navigate('/')
        }}
      />
    </>
  )
}
