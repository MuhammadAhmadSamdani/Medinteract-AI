import { BRAND } from '../../config/branding'
import { cn } from '../../utils'

export function LogoMark({ className }) {
  return (
    <svg viewBox="0 0 32 32" className={cn('size-7', className)} aria-hidden>
      <rect width="32" height="32" rx="8" fill="var(--app-accent)" />
      <path d="M16 8v16M8 16h16" stroke="var(--app-on-accent)" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="16" cy="8" r="2.6" fill="var(--app-on-accent)" />
      <circle cx="24" cy="16" r="2.6" fill="var(--app-on-accent)" />
      <circle cx="16" cy="24" r="2.6" fill="var(--app-on-accent)" />
      <circle cx="8" cy="16" r="2.6" fill="var(--app-on-accent)" />
    </svg>
  )
}

export function Logo({ className, showTagline }) {
  return (
    <span className={cn('flex items-center gap-2', className)}>
      <LogoMark />
      <span className="leading-tight">
        <span className="block text-[15px] font-semibold tracking-tight">{BRAND.name}</span>
        {showTagline && <span className="block text-xs text-muted">{BRAND.tagline}</span>}
      </span>
    </span>
  )
}
