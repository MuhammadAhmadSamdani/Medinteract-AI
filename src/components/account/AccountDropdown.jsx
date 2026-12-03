import { useNavigate } from 'react-router-dom'
import { Settings, UserRound, Sun, Moon, Monitor, Database, LayoutDashboard, LogOut, ChevronsUpDown } from 'lucide-react'
import { Dropdown, MenuItem, MenuSeparator, MenuLabel, Badge, Tooltip } from '../ui'
import { useAuth } from '../../context/AuthContext'
import { useSettings } from '../../context/ThemeProvider'
import { useUI } from '../../context/UIContext'
import { cn } from '../../utils'

export function Avatar({ name = '?', className }) {
  const initials = name
    .split(/\s+/)
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
  return (
    <span className={cn('inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-semibold text-white', className)} aria-hidden>
      {initials}
    </span>
  )
}

export function AccountDropdown({ collapsed }) {
  const { user, logout, isAdmin } = useAuth()
  const { settings, update } = useSettings()
  const { openSettings, setProfileOpen, setMobileSidebar } = useUI()
  const navigate = useNavigate()
  if (!user) return null

  const themes = [
    { value: 'light', label: 'Light', icon: Sun },
    { value: 'dark', label: 'Dark', icon: Moon },
    { value: 'system', label: 'System', icon: Monitor },
  ]

  return (
    <Dropdown
      side="top"
      align="start"
      className="w-[260px]"
      trigger={({ toggle, open }) => {
        const btn = (
          <button
            onClick={toggle}
            aria-expanded={open}
            aria-haspopup="menu"
            className={cn('flex items-center gap-2.5 rounded-xl text-left transition-colors hover:bg-hover', collapsed ? 'p-1' : 'w-full p-2', open && 'bg-hover')}
          >
            <Avatar name={user.name} />
            {!collapsed && (
              <>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{user.name}</span>
                  <span className="block truncate text-xs text-muted">{user.role === 'admin' ? 'Admin · Demo account' : 'Demo account'}</span>
                </span>
                <ChevronsUpDown className="size-4 text-faint" />
              </>
            )}
          </button>
        )
        return collapsed ? (
          <Tooltip label="Account" side="right">
            {btn}
          </Tooltip>
        ) : (
          <div className="w-full">{btn}</div>
        )
      }}
    >
      <div className="flex items-center gap-2.5 px-2.5 py-2">
        <Avatar name={user.name} />
        <div className="min-w-0">
          <div className="truncate text-sm font-medium">{user.name}</div>
          <div className="truncate text-xs text-muted">{user.email}</div>
        </div>
      </div>
      <div className="px-2.5 pb-1">
        <Badge tone="amber">Demo authentication</Badge>
      </div>
      <MenuSeparator />
      <MenuItem icon={UserRound} onClick={() => (setProfileOpen(true), setMobileSidebar(false))}>
        My Profile
      </MenuItem>
      <MenuItem icon={Settings} onClick={() => (openSettings('general'), setMobileSidebar(false))}>
        Settings
      </MenuItem>
      <MenuItem icon={Database} onClick={() => (openSettings('data'), setMobileSidebar(false))}>
        Data Controls
      </MenuItem>
      <MenuSeparator />
      <MenuLabel>Theme</MenuLabel>
      <div className="flex gap-1 px-1.5 pb-1" data-keep-open>
        {themes.map((t) => (
          <button
            key={t.value}
            role="menuitemradio"
            aria-checked={settings.theme === t.value}
            onClick={() => update({ theme: t.value })}
            className={cn(
              'flex flex-1 flex-col items-center gap-1 rounded-lg py-2 text-xs transition-colors hover:bg-hover',
              settings.theme === t.value ? 'bg-hover font-medium text-fg' : 'text-muted',
            )}
          >
            <t.icon className="size-4" />
            {t.label}
          </button>
        ))}
      </div>
      <MenuSeparator />
      {isAdmin && (
        <MenuItem icon={LayoutDashboard} onClick={() => navigate('/admin')}>
          Admin Panel
        </MenuItem>
      )}
      <MenuItem
        icon={LogOut}
        onClick={async () => {
          await logout()
          navigate('/login')
        }}
      >
        Log out
      </MenuItem>
    </Dropdown>
  )
}
