import { useState } from 'react'
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { LayoutDashboard, Database, Cpu, Brain, Pill, GitCompareArrows, ChartColumn, Settings, ArrowLeft, Menu } from 'lucide-react'
import { Logo } from '../components/brand/Logo'
import { IconButton } from '../components/ui'
import { RequireAuth } from './AppLayout'
import { ThemePicker } from '../components/account/ThemePicker'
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
      <div className="case-sidebar-brand">
        <Logo />
        <span className="admin-chip">Admin</span>
      </div>
      <p className="admin-nav-label">Menu</p>
      <nav className="scroll-thin flex-1 space-y-1 overflow-y-auto px-3" aria-label="Admin">
        {NAV.map((n) => (
          <NavLink
            key={n.to}
            to={n.to}
            end={n.end}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn('admin-nav-link', isActive && 'is-active')
            }
          >
            <span className="admin-nav-icon"><n.icon className="size-[17px]" /></span>
            {n.label}
          </NavLink>
        ))}
      </nav>
      <div className="case-sidebar-account">
        <button onClick={() => navigate('/')} className="admin-nav-link w-full">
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
  return (
    <RequireAuth admin>
      <div className="flex h-full overflow-hidden">
        {isDesktop ? (
          <aside className="case-sidebar w-[260px] shrink-0">
            <AdminNav />
          </aside>
        ) : (
          <AnimatePresence>
            {open && (
              <>
                <motion.div className="fixed inset-0 z-40 bg-black/40" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
                <motion.aside
                  className="case-sidebar fixed inset-y-0 left-0 z-50 w-[270px]"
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
          <header className="workspace-topbar">
            {!isDesktop && <IconButton label="Open admin menu" icon={Menu} onClick={() => setOpen(true)} />}
            <div className="workspace-breadcrumb"><span>Administration</span></div>
            <div className="flex-1" />
            <ThemePicker />
          </header>
          <main className="scroll-thin flex-1 overflow-y-auto">
            <motion.div key={location.pathname} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: 'easeOut' }} className="mx-auto max-w-7xl px-4 py-6 sm:px-8 sm:py-9">
              <Outlet />
            </motion.div>
          </main>
        </div>
      </div>
    </RequireAuth>
  )
}
