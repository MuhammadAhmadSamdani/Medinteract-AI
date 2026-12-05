import { Link, Navigate, Outlet, useLocation } from 'react-router-dom'
import { Sidebar } from '../components/sidebar/Sidebar'
import { SearchHistoryModal } from '../components/sidebar/SearchHistoryModal'
import { SettingsModal, ProfileModal } from '../components/account/SettingsModal'
import { useAuth } from '../context/AuthContext'

export function RequireAuth({ children, admin }) {
  const { user, isAdmin } = useAuth()
  const location = useLocation()
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  if (admin && !isAdmin)
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-center">
        <h1 className="text-lg font-semibold">Admin access required</h1>
        <p className="text-sm text-muted">Sign in with a demo administrator account to view the admin panel.</p>
        <Link to="/" className="mt-2 text-sm font-medium text-accent-text hover:underline">
          Back to workspace
        </Link>
      </div>
    )
  return children
}

export default function AppLayout() {
  return (
    <RequireAuth>
      <div className="flex h-full overflow-hidden">
        <a href="#workspace-main" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded-lg focus:bg-surface focus:px-3 focus:py-2">
          Skip to workspace
        </a>
        <Sidebar />
        <main id="workspace-main" tabIndex={-1} className="flex min-w-0 flex-1 flex-col bg-bg">
          <Outlet />
        </main>
        <SearchHistoryModal />
        <SettingsModal />
        <ProfileModal />
      </div>
    </RequireAuth>
  )
}
