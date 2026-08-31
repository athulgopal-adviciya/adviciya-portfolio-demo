import { cn } from '@/lib/utils'

/** The site's only icon. No icon library is installed. */
export function Chevron({
  dir = 'right',
  className,
}: {
  dir?: 'right' | 'down'
  className?: string
}) {
  return (
    <svg
      width="8"
      height="8"
      viewBox="0 0 8 8"
      aria-hidden="true"
      focusable="false"
      className={cn('inline-block shrink-0', dir === 'down' && 'rotate-90', className)}
    >
      <polygon points="0,0 8,4 0,8" fill="currentColor" />
    </svg>
  )
}
