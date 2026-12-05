import { useMemo } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ClipboardPlus, FolderOpen, PanelLeftClose, PanelLeftOpen, Search, Timer, X } from 'lucide-react'
import { LogoMark, Logo } from '../brand/Logo'
import { Tooltip, IconButton } from '../ui'
import { HistoryItem } from './HistoryItem'
import { AccountDropdown } from '../account/AccountDropdown'
import { useHistory } from '../../context/HistoryContext'
import { useUI } from '../../context/UIContext'
import { useMediaQuery } from '../../hooks'
import { HISTORY_GROUPS, historyGroupFor, cn } from '../../utils'

function NavButton({ icon: Icon, label, onClick, collapsed, active, primary }) {
  const btn = (
    <button
      onClick={onClick}
      aria-label={label}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'case-nav-button',
        collapsed && 'is-collapsed',
        primary && 'case-nav-primary',
      )}
    >
      <Icon className="size-[18px] shrink-0" />
      {!collapsed && <span className="flex-1 text-left">{label}</span>}
    </button>
  )
  return collapsed ? (
    <Tooltip label={label} side="right">
      {btn}
    </Tooltip>
  ) : (
    btn
  )
}

function SidebarContent({ collapsed, onToggle, isMobile }) {
  const { conversations } = useHistory()
  const { setSearchOpen, setMobileSidebar } = useUI()
  const navigate = useNavigate()
  const { pathname } = useLocation()

  const groups = useMemo(() => {
    const sorted = [...conversations].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    const pinned = sorted.filter((c) => c.pinned)
    const byGroup = HISTORY_GROUPS.map((g) => [g, sorted.filter((c) => !c.pinned && historyGroupFor(c.updatedAt) === g)])
    return [['Pinned', pinned], ...byGroup].filter(([, l]) => l.length)
  }, [conversations])

  const go = (path) => {
    navigate(path)
    setMobileSidebar(false)
  }

  return (
    <div className="flex h-full flex-col">
      <div className={cn('case-sidebar-brand', collapsed && 'justify-center')}>
        {collapsed ? (
          <Tooltip label="Open sidebar" side="right">
            <button onClick={onToggle} className="group relative flex size-9 items-center justify-center rounded-lg hover:bg-hover" aria-label="Open sidebar">
              <LogoMark className="size-7 group-hover:opacity-0" />
              <PanelLeftOpen className="absolute size-[18px] opacity-0 group-hover:opacity-100" />
            </button>
          </Tooltip>
        ) : (
          <>
            <button onClick={() => go('/')} className="rounded-lg p-1 hover:bg-hover" aria-label="Workspace home">
              <Logo />
            </button>
            <IconButton label="Close sidebar" icon={isMobile ? X : PanelLeftClose} onClick={onToggle} tooltipSide="right" />
          </>
        )}
      </div>

      <nav className="case-nav" aria-label="Primary">
        <NavButton primary icon={ClipboardPlus} label="New analysis" collapsed={collapsed} onClick={() => go('/')} active={pathname === '/'} />
        <NavButton icon={Search} label="Search history" collapsed={collapsed} onClick={() => { setMobileSidebar(false); setSearchOpen(true) }} />
        <NavButton icon={Timer} label="Temporary analysis" collapsed={collapsed} onClick={() => go('/temporary')} active={pathname.startsWith('/temporary')} />
      </nav>

      <div className={cn('case-history scroll-thin', collapsed && 'invisible')}>
        <div className="case-history-label"><FolderOpen size={16} /> Saved cases</div>
        {groups.length === 0 ? (
          <p className="case-history-empty">Completed and in-progress cases appear here.</p>
        ) : (
          groups.map(([label, items]) => (
            <section key={label} className="mb-4" aria-label={label}>
              <h3 className="case-history-date">{label}</h3>
              {items.map((c) => (
                <HistoryItem key={c.id} conv={c} />
              ))}
            </section>
          ))
        )}
      </div>

      <div className={cn('case-sidebar-account', collapsed && 'flex justify-center')}>
        <AccountDropdown collapsed={collapsed} />
      </div>
    </div>
  )
}

export function Sidebar() {
  const { sidebarCollapsed, setSidebarCollapsed, mobileSidebar, setMobileSidebar } = useUI()
  const isDesktop = useMediaQuery('(min-width: 768px)')

  if (isDesktop)
    return (
      <motion.aside
        animate={{ width: sidebarCollapsed ? 60 : 260 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        className="case-sidebar relative z-20 h-full shrink-0"
      >
        <div className={sidebarCollapsed ? 'w-[60px]' : 'w-[260px]'} style={{ height: '100%' }}>
          <SidebarContent collapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} />
        </div>
      </motion.aside>
    )

  return (
    <AnimatePresence>
      {mobileSidebar && (
        <>
          <motion.div className="fixed inset-0 z-40 bg-black/40" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMobileSidebar(false)} />
          <motion.aside
            className="case-sidebar fixed inset-y-0 left-0 z-50 w-[280px] max-w-[85vw]"
            initial={{ x: -300 }}
            animate={{ x: 0 }}
            exit={{ x: -300 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
          >
            <SidebarContent collapsed={false} isMobile onToggle={() => setMobileSidebar(false)} />
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
