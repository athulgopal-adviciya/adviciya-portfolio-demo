import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

/**
 * The 12-column grid. Children position themselves with explicit spans
 * (`lg:col-span-7 lg:col-start-1`). No section centres its content by default (R7).
 */
export function Grid({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('grid-12', className)}>{children}</div>
}
