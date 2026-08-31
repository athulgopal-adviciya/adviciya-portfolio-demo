import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

/** The only place page width is decided (kit/21 progressive container). */
export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('container', className)}>{children}</div>
}
