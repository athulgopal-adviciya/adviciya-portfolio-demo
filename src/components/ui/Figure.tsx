import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

/**
 * A drawing or plate, with the surrounding copy as its only explanation.
 *
 * BUG-002 B — `caption` was required, which is why six captions got written that were
 * never in the content sheet. It is now OPTIONAL, and the page passes it nowhere: a
 * figure sits under the sheet lines it illustrates and takes its meaning from them.
 * The accessible description belongs on the figure's own `aria-label` / `alt` (see
 * `alts` in content/sections.ts), which is never rendered as reading copy.
 *
 * The prop is kept rather than deleted so the client can approve a caption later and it
 * has somewhere to go. Do not invent one to fill it.
 */
export function Figure({
  children,
  caption,
  className,
}: {
  children: ReactNode
  caption?: string
  className?: string
}) {
  return (
    <figure className={cn('m-0', className)}>
      {children}
      {caption ? (
        <figcaption className="mt-4 text-label uppercase text-[color:var(--fg-subtle)]">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  )
}
