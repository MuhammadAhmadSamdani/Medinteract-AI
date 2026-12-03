import { useState } from 'react'
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { LayoutDashboard, Database, Cpu, Brain, Pill, GitCompareArrows, ChartColumn, Settings, ArrowLeft, Menu, Sun, Moon } from 'lucide-react'
import { Logo } from '../components/brand/Logo'
import { IconButton, Badge } from '../components/ui'
import { RequireAuth } from './AppLayout'
import { useSettings } from '../context/ThemeProvider'
import { useMediaQuery } from '../hooks'
import { cn } from '../utils'

const NAV = [
  { to: '/admin', end: true, label: 'Dashboard Overview', icon: LayoutDashboard },
  { to: '/admin/datasets', label: 'Dataset Management', icon: Database },
  { to: '/admin/models', label: 'Model Management', icon: Cpu },
  { to: '/admin/training', label: 'Model Training', icon: Brain },
  { to: '/admin/medicines', label: 'Medicine Database', icon: Pill },
  { to: '/admin/interactions', label: 'Drug Interactions', icon: GitCompareArrows },
  { to: '/admin/statistics', label: 'Analysis Statistics', icon: ChartColumn },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
]

function AdminNav({ onNavigate }) {
  const navigate = useNavigate()
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-14 items-center justify-between px-4">
        <Logo />
      </div>
      <div className="px-4 pb-3">
        <Badge tone="blue">Admin · Demo</Badge>
      </div>
      <nav className="flex-1 space-y-0.5 px-2" aria-label="Admin">
        {NAV.map((n) => (
          <NavLink
            key={n.to}
            to={n.to}
            end={n.end}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn('flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm transition-colors', isActive ? 'bg-hover font-medium text-fg' : 'text-muted hover:bg-hover hover:text-fg')
            }
          >
            <n.icon className="size-[18px]" />
            {n.label}
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-line p-2">
        <button onClick={() => navigate('/')} className="flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-sm text-muted hover:bg-hover hover:text-fg">
          <ArrowLeft className="size-[18px]" /> Back to workspace
        </button>
      </div>
    </div>
  )
}

export default function AdminLayout() {
  const isDesktop = useMediaQuery('(min-width: 1024px)')
  const location = useLocation()
  const [open, setOpen] = useState(false)
  const { resolvedTheme, update } = useSettings()
  return (
    <RequireAuth admin>
      <div className="flex h-full overflow-hidden">
        {isDesktop ? (
          <aside className="w-[248px] shrink-0 border-r border-line bg-sidebar">
            <AdminNav />
          </aside>
        ) : (
          <AnimatePresence>
            {open && (
              <>
                <motion.div className="fixed inset-0 z-40 bg-black/40" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
                <motion.aside
                  className="fixed inset-y-0 left-0 z-50 w-[260px] border-r border-line bg-sidebar"
                  initial={{ x: -280 }}
                  animate={{ x: 0 }}
                  exit={{ x: -280 }}
                  transition={{ duration: 0.2 }}
                >
                  <AdminNav onNavigate={() => setOpen(false)} />
                </motion.aside>
              </>
            )}
          </AnimatePresence>
        )}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-14 shrink-0 items-center gap-2 border-b border-line px-3 sm:px-6">
            {!isDesktop && <IconButton label="Open admin menu" icon={Menu} onClick={() => setOpen(true)} />}
            <span className="text-sm font-medium text-muted">Administration</span>
            <div className="flex-1" />
            <IconButton
              label={resolvedTheme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              icon={resolvedTheme === 'dark' ? Sun : Moon}
              onClick={() => update({ theme: resolvedTheme === 'dark' ? 'light' : 'dark' })}
            />
          </header>
          <main className="scroll-thin flex-1 overflow-y-auto">
            <motion.div key={location.pathname} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }} className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
              <Outlet />
            </motion.div>
          </main>
        </div>
      </div>
    </RequireAuth>
  )
}
