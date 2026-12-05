import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { local } from '../services/storage'

const DEFAULTS = {
  theme: 'system',
  defaultView: 'patient', // patient | doctor
  language: 'en', // en | ur (Patient View explanations)
  temporaryByDefault: false,
}

const SettingsContext = createContext(null)
const THEME_COLORS = { light: '#f5f7fa', dark: '#0f141a', purple: '#16131b' }

export function ThemeProvider({ children }) {
  const [settings, setSettings] = useState(() => ({ ...DEFAULTS, ...local.get('settings', {}) }))
  const [systemDark, setSystemDark] = useState(() => window.matchMedia('(prefers-color-scheme: dark)').matches)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const on = (e) => setSystemDark(e.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])

  const resolvedTheme = Object.hasOwn(THEME_COLORS, settings.theme) ? settings.theme : systemDark ? 'dark' : 'light'

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', resolvedTheme !== 'light')
    root.dataset.theme = resolvedTheme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLORS[resolvedTheme])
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
