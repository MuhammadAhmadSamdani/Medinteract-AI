import { useEffect, useState } from 'react'
import { Settings2, Stethoscope, Database, UserRound, Sun, Moon, Monitor, Trash2, Download } from 'lucide-react'
import { Modal, Segmented, Switch, Button, ConfirmDialog, Select, Badge } from '../ui'
import { useUI } from '../../context/UIContext'
import { useSettings } from '../../context/ThemeProvider'
import { useHistory } from '../../context/HistoryContext'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { local, files } from '../../services/storage'
import { downloadBlob, cn } from '../../utils'
import { useNavigate } from 'react-router-dom'

const TABS = [
  { key: 'general', label: 'General', icon: Settings2 },
  { key: 'analysis', label: 'Analysis', icon: Stethoscope },
  { key: 'data', label: 'Data controls', icon: Database },
  { key: 'account', label: 'Account', icon: UserRound },
]

const Row = ({ title, hint, children }) => (
  <div className="flex items-center justify-between gap-4 border-b border-line py-3.5 last:border-0">
    <div>
      <div className="text-sm">{title}</div>
      {hint && <div className="mt-0.5 text-xs text-muted">{hint}</div>}
    </div>
    <div className="shrink-0">{children}</div>
  </div>
)

export function SettingsModal() {
  const { settingsTab, setSettingsTab, closeSettings, setProfileOpen } = useUI()
  const { settings, update } = useSettings()
  const { conversations, clearAll } = useHistory()
  const { user, logout } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const [confirm, setConfirm] = useState(null) // 'history' | 'all'
  const [fileCount, setFileCount] = useState(0)

  useEffect(() => {
    if (settingsTab === 'data') files.count().then(setFileCount)
  }, [settingsTab, conversations.length])

  return (
    <>
      <Modal open={!!settingsTab} onClose={closeSettings} title="Settings" size="lg">
        <div className="flex flex-col gap-4 sm:flex-row">
          <nav className="flex gap-1 overflow-x-auto sm:w-44 sm:flex-col" aria-label="Settings sections">
            {TABS.map((t) => (
              <button
                key={t.key}
                onClick={() => setSettingsTab(t.key)}
                aria-current={settingsTab === t.key}
                className={cn(
                  'flex shrink-0 items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm transition-colors',
                  settingsTab === t.key ? 'bg-hover font-medium' : 'text-muted hover:bg-hover hover:text-fg',
                )}
              >
                <t.icon className="size-4" />
                {t.label}
              </button>
            ))}
          </nav>
          <div className="min-h-[320px] flex-1">
            {settingsTab === 'general' && (
              <>
                <Row title="Theme">
                  <Segmented
                    size="sm"
                    value={settings.theme}
                    onChange={(theme) => update({ theme })}
                    options={[
                      { value: 'light', label: 'Light', icon: Sun },
                      { value: 'dark', label: 'Dark', icon: Moon },
                      { value: 'system', label: 'System', icon: Monitor },
                    ]}
                  />
                </Row>
                <Row title="Explanation language" hint="Default language for Patient View explanations.">
                  <Select value={settings.language} onChange={(e) => update({ language: e.target.value })} className="w-36">
                    <option value="en">English</option>
                    <option value="ur">اردو (Urdu)</option>
                  </Select>
                </Row>
              </>
            )}
            {settingsTab === 'analysis' && (
              <>
                <Row title="Default view" hint="Used for new analyses. You can switch at any time.">
                  <Segmented
                    size="sm"
                    value={settings.defaultView}
                    onChange={(defaultView) => update({ defaultView })}
                    options={[
                      { value: 'patient', label: 'Patient' },
                      { value: 'doctor', label: 'Doctor' },
                    ]}
                  />
                </Row>
                <Row title="Temporary analysis by default" hint="New analyses won't be saved to history.">
                  <Switch checked={settings.temporaryByDefault} onChange={(v) => update({ temporaryByDefault: v })} label="Temporary analysis by default" />
                </Row>
              </>
            )}
            {settingsTab === 'data' && (
              <>
                <p className="mb-2 rounded-lg bg-subtle px-3 py-2 text-xs text-muted">
                  History is stored only in this browser (LocalStorage and IndexedDB). Browser storage is not encrypted and is not suitable for real medical records.
                </p>
                <Row title="Saved analyses" hint={`${conversations.length} analyses · ${fileCount} stored files`}>
                  <Button
                    size="sm"
                    icon={Download}
                    disabled={!conversations.length}
                    onClick={() => downloadBlob(new Blob([JSON.stringify(conversations, null, 2)], { type: 'application/json' }), 'medinteract-history.json')}
                  >
                    Export
                  </Button>
                </Row>
                <Row title="Clear all history" hint="Deletes every saved analysis and uploaded file.">
                  <Button size="sm" variant="danger-ghost" icon={Trash2} disabled={!conversations.length} onClick={() => setConfirm('history')}>
                    Clear
                  </Button>
                </Row>
                <Row title="Clear all local data" hint="Removes history, files, settings, demo database edits and signs you out.">
                  <Button size="sm" variant="danger-ghost" icon={Trash2} onClick={() => setConfirm('all')}>
                    Clear everything
                  </Button>
                </Row>
              </>
            )}
            {settingsTab === 'account' && user && (
              <>
                <Row title={user.name} hint={user.email}>
                  <Badge tone="amber">Demo account</Badge>
                </Row>
                <Row title="Role" hint="Roles are simulated until backend authentication is connected.">
                  <Badge>{user.role === 'admin' ? 'Administrator' : 'User'}</Badge>
                </Row>
                <Row title="Profile">
                  <Button
                    size="sm"
                    onClick={() => {
                      closeSettings()
                      setProfileOpen(true)
                    }}
                  >
                    Edit profile
                  </Button>
                </Row>
                <Row title="Log out of this browser">
                  <Button
                    size="sm"
                    onClick={async () => {
                      closeSettings()
                      await logout()
                      navigate('/login')
                    }}
                  >
                    Log out
                  </Button>
                </Row>
              </>
            )}
          </div>
        </div>
      </Modal>
      <ConfirmDialog
        open={confirm === 'history'}
        onClose={() => setConfirm(null)}
        title="Clear all history?"
        description="All saved analyses and uploaded prescription files will be permanently deleted from this browser."
        confirmLabel="Clear history"
        onConfirm={async () => {
          await clearAll()
          toast.success('History cleared')
          navigate('/')
        }}
      />
      <ConfirmDialog
        open={confirm === 'all'}
        onClose={() => setConfirm(null)}
        title="Clear all local data?"
        description="This removes history, files, settings and demo database changes, then reloads the app."
        confirmLabel="Clear everything"
        onConfirm={async () => {
          await files.clearAll()
          local.clearAll()
          window.location.href = '/'
        }}
      />
    </>
  )
}

export function ProfileModal() {
  const { profileOpen, setProfileOpen } = useUI()
  const { user, updateProfile } = useAuth()
  const toast = useToast()
  const [form, setForm] = useState({ name: '', email: '' })
  useEffect(() => {
    if (profileOpen && user) setForm({ name: user.name, email: user.email })
  }, [profileOpen, user])
  if (!user) return null
  return (
    <Modal
      open={profileOpen}
      onClose={() => setProfileOpen(false)}
      title="My Profile"
      description="Demo profile — stored only in this browser."
      size="sm"
      footer={
        <>
          <Button onClick={() => setProfileOpen(false)}>Cancel</Button>
          <Button
            variant="accent"
            disabled={!form.name.trim() || !/\S+@\S+\.\S+/.test(form.email)}
            onClick={async () => {
              await updateProfile({ name: form.name.trim(), email: form.email.trim() })
              toast.success('Profile updated')
              setProfileOpen(false)
            }}
          >
            Save
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        <label className="block space-y-1.5">
          <span className="text-[13px] font-medium">Name</span>
          <input
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="h-9 w-full rounded-lg border border-line bg-surface px-3 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
          />
        </label>
        <label className="block space-y-1.5">
          <span className="text-[13px] font-medium">Email</span>
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="h-9 w-full rounded-lg border border-line bg-surface px-3 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
          />
        </label>
        <p className="text-xs text-muted">Role: {user.role === 'admin' ? 'Administrator (demo)' : 'User (demo)'}</p>
      </div>
    </Modal>
  )
}
