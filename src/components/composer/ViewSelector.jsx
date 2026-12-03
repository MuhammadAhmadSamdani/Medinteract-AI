import { ChevronDown, UserRound, Stethoscope, Check } from 'lucide-react'
import { Dropdown } from '../ui'
import { cn } from '../../utils'

const VIEWS = [
  { value: 'patient', label: 'Patient View', icon: UserRound, hint: 'Plain-language explanations' },
  { value: 'doctor', label: 'Doctor View', icon: Stethoscope, hint: 'Clinical detail and interaction graph' },
]

export function ViewSelector({ value, onChange, side = 'top' }) {
  const current = VIEWS.find((v) => v.value === value) || VIEWS[0]
  return (
    <Dropdown
      side={side}
      align="start"
      className="w-72"
      trigger={({ toggle, open }) => (
        <button
          type="button"
          onClick={toggle}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-label={`Analysis view: ${current.label}`}
          className="flex h-9 items-center gap-1.5 rounded-full px-3 text-[13px] font-medium text-muted transition-colors hover:bg-hover hover:text-fg"
        >
          <current.icon className="size-4" />
          <span className="hidden sm:inline">{current.label}</span>
          <ChevronDown className="size-3.5" />
        </button>
      )}
    >
      {VIEWS.map((v) => (
        <button
          key={v.value}
          role="menuitem"
          onClick={() => onChange(v.value)}
          className={cn('flex w-full items-start gap-3 rounded-lg px-2.5 py-2 text-left hover:bg-hover focus-visible:bg-hover', value === v.value && 'bg-hover/60')}
        >
          <v.icon className="mt-0.5 size-4 shrink-0" />
          <span className="flex-1">
            <span className="block text-sm font-medium">{v.label}</span>
            <span className="block text-xs text-muted">{v.hint}</span>
          </span>
          {value === v.value && <Check className="mt-0.5 size-4 text-accent" />}
        </button>
      ))}
    </Dropdown>
  )
}
