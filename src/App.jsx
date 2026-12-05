import { lazy, Suspense } from 'react'
import { BrowserRouter, HashRouter, Routes, Route, Navigate } from 'react-router-dom'
import { ThemeProvider } from './context/ThemeProvider'
import { AuthProvider } from './context/AuthContext'
import { HistoryProvider } from './context/HistoryContext'
import { ToastProvider } from './context/ToastContext'
import { UIProvider } from './context/UIContext'
import AppLayout from './layouts/AppLayout'
import Workspace from './pages/Workspace'
import { Login, Register } from './pages/Auth'
import { Spinner } from './components/ui'

const AdminLayout = lazy(() => import('./layouts/AdminLayout'))
const Overview = lazy(() => import('./pages/admin/Overview'))
const Datasets = lazy(() => import('./pages/admin/Datasets'))
const Models = lazy(() => import('./pages/admin/Models'))
const Training = lazy(() => import('./pages/admin/Training'))
const MedicineDatabase = lazy(() => import('./pages/admin/MedicineDatabase'))
const InteractionDatabase = lazy(() => import('./pages/admin/InteractionDatabase'))
const Statistics = lazy(() => import('./pages/admin/Statistics'))
const AdminSettings = lazy(() => import('./pages/admin/AdminSettings'))

// The client preview build is opened from disk, where only hash URLs work.
const Router = import.meta.env.MODE === 'client' ? HashRouter : BrowserRouter

const Loading = () => (
  <div className="flex h-full items-center justify-center text-muted">
    <Spinner />
  </div>
)

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <HistoryProvider>
          <ToastProvider>
            <UIProvider>
              <Router>
                <Suspense fallback={<Loading />}>
                  <Routes>
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route element={<AppLayout />}>
                      <Route index element={<Workspace key="new" />} />
                      <Route path="c/:id" element={<Workspace key="saved" />} />
                      <Route path="temporary" element={<Workspace key="temp" temporary />} />
                    </Route>
                    <Route path="admin" element={<AdminLayout />}>
                      <Route index element={<Overview />} />
                      <Route path="datasets" element={<Datasets />} />
                      <Route path="models" element={<Models />} />
                      <Route path="training" element={<Training />} />
                      <Route path="medicines" element={<MedicineDatabase />} />
                      <Route path="interactions" element={<InteractionDatabase />} />
                      <Route path="statistics" element={<Statistics />} />
                      <Route path="settings" element={<AdminSettings />} />
                    </Route>
                    <Route path="*" element={<Navigate to="/" replace />} />
                  </Routes>
                </Suspense>
              </Router>
            </UIProvider>
          </ToastProvider>
        </HistoryProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}
