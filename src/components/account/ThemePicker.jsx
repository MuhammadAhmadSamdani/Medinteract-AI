import { Monitor, Moon, MoonStar, Sun } from 'lucide-react'
import { useSettings } from '../../context/ThemeProvider'
import { Select } from '../ui'

export const THEME_OPTIONS = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'purple', label: 'Dark purple', icon: MoonStar },
  { value: 'system', label: 'System', icon: Monitor },
]

export function ThemePicker() {
  const { settings, update } = useSettings()
  return (
    <Select aria-label="Theme" value={settings.theme} onChange={(e) => update({ theme: e.target.value })} className="theme-picker">
      {THEME_OPTIONS.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
    </Select>
  )
}
