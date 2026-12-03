import { createContext, useContext, useMemo, useState } from 'react'
import { local } from '../services/storage'

const UIContext = createContext(null)

export function UIProvider({ children }) {
  const [sidebarCollapsed, setSidebarCollapsedState] = useState(() => local.get('ui.sidebarCollapsed', false))
  const [mobileSidebar, setMobileSidebar] = useState(false)
  const [settingsTab, setSettingsTab] = useState(null) // null = closed
  const [profileOpen, setProfileOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)

  const value = useMemo(
    () => ({
      sidebarCollapsed,
      setSidebarCollapsed: (v) => {
        setSidebarCollapsedState(v)
        local.set('ui.sidebarCollapsed', v)
      },
      mobileSidebar,
      setMobileSidebar,
      settingsTab,
      openSettings: (tab = 'general') => setSettingsTab(tab),
      closeSettings: () => setSettingsTab(null),
      setSettingsTab,
      profileOpen,
      setProfileOpen,
      searchOpen,
      setSearchOpen,
    }),
    [sidebarCollapsed, mobileSidebar, settingsTab, profileOpen, searchOpen],
  )
  return <UIContext.Provider value={value}>{children}</UIContext.Provider>
}

export const useUI = () => useContext(UIContext)
