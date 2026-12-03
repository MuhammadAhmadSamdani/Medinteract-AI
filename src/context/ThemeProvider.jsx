import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { local } from '../services/storage'

const DEFAULTS = {
  theme: 'system', // light | dark | system
  defaultView: 'patient', // patient | doctor
  language: 'en', // en | ur (Patient View explanations)
  temporaryByDefault: false,
}

const SettingsContext = createContext(null)

export function ThemeProvider({ children }) {
  const [settings, setSettings] = useState(() => ({ ...DEFAULTS, ...local.get('settings', {}) }))
  const [systemDark, setSystemDark] = useState(() => window.matchMedia('(prefers-color-scheme: dark)').matches)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const on = (e) => setSystemDark(e.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])

  const resolvedTheme = settings.theme === 'system' ? (systemDark ? 'dark' : 'light') : settings.theme

  useEffect(() => {
    document.documentElement.classList.toggle('dark', resolvedTheme === 'dark')
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', resolvedTheme === 'dark' ? '#212121' : '#ffffff')
  }, [resolvedTheme])

  useEffect(() => local.set('settings', settings), [settings])

  const value = useMemo(
    () => ({
      settings,
      resolvedTheme,
      update: (patch) => setSettings((s) => ({ ...s, ...patch })),
      reset: () => setSettings(DEFAULTS),
    }),
    [settings, resolvedTheme],
  )
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
}

export const useSettings = () => useContext(SettingsContext)
