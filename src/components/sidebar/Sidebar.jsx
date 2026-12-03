import { useMemo } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { PanelLeftClose, PanelLeftOpen, SquarePen, Search, Timer, X } from 'lucide-react'
import { LogoMark, Logo } from '../brand/Logo'
import { Tooltip, IconButton } from '../ui'
import { HistoryItem } from './HistoryItem'
import { AccountDropdown } from '../account/AccountDropdown'
import { useHistory } from '../../context/HistoryContext'
import { useUI } from '../../context/UIContext'
import { useMediaQuery } from '../../hooks'
import { HISTORY_GROUPS, historyGroupFor, cn } from '../../utils'

function NavButton({ icon: Icon, label, onClick, collapsed, active, shortcut }) {
  const btn = (
    <button
      onClick={onClick}
      aria-label={label}
      className={cn(
        'flex h-9 items-center gap-2.5 rounded-lg text-sm transition-colors hover:bg-hover',
        collapsed ? 'w-9 justify-center' : 'w-full px-2.5',
        active && 'bg-hover',
      )}
    >
      <Icon className="size-[18px] shrink-0" />
      {!collapsed && <span className="flex-1 text-left">{label}</span>}
      {!collapsed && shortcut && <span className="text-xs text-faint opacity-0 group-hover:opacity-100">{shortcut}</span>}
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
      <div className={cn('flex h-14 shrink-0 items-center', collapsed ? 'justify-center' : 'justify-between px-3')}>
        {collapsed ? (
          <Tooltip label="Open sidebar" side="right">
            <button onClick={onToggle} className="group relative flex size-9 items-center justify-center rounded-lg hover:bg-hover" aria-label="Open sidebar">
              <LogoMark className="size-7 group-hover:opacity-0" />
              <PanelLeftOpen className="absolute size-[18px] opacity-0 group-hover:opacity-100" />
            </button>
          </Tooltip>
        ) : (
          <>
            <button onClick={() => go('/')} className="rounded-lg px-1 py-1 hover:bg-hover" aria-label="New analysis">
              <Logo />
            </button>
            <IconButton label={isMobile ? 'Close sidebar' : 'Close sidebar'} icon={isMobile ? X : PanelLeftClose} onClick={onToggle} tooltipSide="right" />
          </>
        )}
      </div>

      <nav className={cn('flex shrink-0 flex-col gap-0.5', collapsed ? 'items-center px-2' : 'px-2')} aria-label="Primary">
        <NavButton icon={SquarePen} label="New Analysis" collapsed={collapsed} onClick={() => go('/')} active={pathname === '/'} />
        <NavButton icon={Search} label="Search History" collapsed={collapsed} onClick={() => setSearchOpen(true)} />
        <NavButton icon={Timer} label="Temporary Analysis" collapsed={collapsed} onClick={() => go('/temporary')} active={pathname.startsWith('/temporary')} />
      </nav>

      <div className={cn('scroll-thin mt-3 flex-1 overflow-y-auto px-2 pb-3', collapsed && 'invisible')}>
        {groups.length === 0 ? (
          <p className="px-2.5 py-2 text-xs leading-relaxed text-faint">Your saved analyses will appear here. History is stored only in this browser.</p>
        ) : (
          groups.map(([label, items]) => (
            <section key={label} className="mb-4" aria-label={label}>
              <h3 className="px-2.5 pb-1 text-xs font-medium text-faint">{label}</h3>
              {items.map((c) => (
                <HistoryItem key={c.id} conv={c} />
              ))}
            </section>
          ))
        )}
      </div>

      <div className={cn('shrink-0 border-t border-line p-2', collapsed && 'flex justify-center')}>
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
        className="h-full shrink-0 overflow-hidden border-r border-line bg-sidebar"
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
            className="fixed inset-y-0 left-0 z-50 w-[280px] max-w-[85vw] border-r border-line bg-sidebar"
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
