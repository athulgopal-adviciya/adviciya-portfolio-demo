import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

/**
 * One sentence, given weight. ONE per section (R6). This is the main device that
 * stops a paragraph being followed directly by another paragraph.
 */
export function PullQuote({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p
      className={cn(
        'wipe border-l-[3px] border-[color:var(--accent)] pl-6 text-statement text-[color:var(--fg)] sm:pl-7',
        className,
      )}
    >
      {children}
    </p>
  )
}
