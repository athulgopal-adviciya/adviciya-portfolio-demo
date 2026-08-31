'use client'

import { cn } from '@/lib/utils'

/**
 * A nav link that looks like a link, says where you are, and scrolls there (R13).
 *
 * Hover = N4, weight and colour only. The hidden duplicate at 600 reserves the
 * width so the shift causes NO reflow. The active link is the one underline on
 * the page — a visitor needs to see where they are.
 */
export function NavLink({
  href,
  label,
  active,
  onNavigate,
}: {
  href: string
  label: string
  active: boolean
  onNavigate?: () => void
}) {
  return (
    <a
      href={href}
      aria-current={active ? 'true' : undefined}
      onClick={onNavigate}
      className={cn(
        'relative inline-grid py-2 text-small transition-colors duration-150',
        active ? 'text-[color:var(--accent)]' : 'text-[color:var(--fg-muted)] hover:text-[color:var(--fg)]',
      )}
    >
      <span aria-hidden="true" className="invisible col-start-1 row-start-1 font-semibold">{label}</span>
      <span className={cn('col-start-1 row-start-1', active ? 'font-semibold' : 'font-normal hover:font-semibold')}>
        {label}
      </span>
      {active ? (
        <span aria-hidden="true" className="absolute -bottom-2 left-0 h-0.5 w-full bg-[color:var(--accent)]" />
      ) : null}
    </a>
  )
}
