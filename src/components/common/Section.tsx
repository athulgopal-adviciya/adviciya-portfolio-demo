import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import type { Zone } from '@/lib/constants'

/**
 * One section. The anatomy enforcer (R15).
 *
 * Padding is fixed at 80px top and bottom — a section may NOT set its own. Eleven
 * different paddings is what made the first build's sections run together. If a
 * section seems to need different spacing, the rhythm is wrong, not the section.
 *
 * `divider` draws a hairline above, for a section that shares a ground with the one
 * before it. Zone changes need none — the ground change is the boundary.
 */
export function Section({
  id,
  zone,
  children,
  divider = false,
  className,
  labelledBy,
}: {
  id: string
  zone: Zone
  children: ReactNode
  divider?: boolean
  className?: string
  labelledBy?: string
}) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      data-zone={zone}
      className={cn(`zone-${zone}`, 'relative bg-[color:var(--ground)] py-sec', className)}
    >
      {divider ? (
        <div className="container" aria-hidden="true">
          <div className="-mt-sec mb-sec h-px bg-[color:var(--hairline)]" />
        </div>
      ) : null}
      {children}
    </section>
  )
}
