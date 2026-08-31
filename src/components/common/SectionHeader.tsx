import { cn } from '@/lib/utils'

/**
 * A red rule and a heading. Nothing else (R13) — no eyebrow on the headline, no
 * invented kicker. The section number is a quiet marker ABOVE the rule, in the
 * margin, not a label dressed up as UI.
 *
 * R20: the heading and its supporting paragraph share one column block. Put the
 * lead directly beneath this component, never across the grid from it.
 */
export function SectionHeader({
  heading,
  id,
  n,
  as: Tag = 'h2',
  size = 'h2',
  hang = false,
  className,
}: {
  heading: string
  id?: string
  n?: string
  as?: 'h1' | 'h2'
  size?: 'hero' | 'h1' | 'h2'
  hang?: boolean
  className?: string
}) {
  const sizeClass = { hero: 'text-hero measure-hero', h1: 'text-h1', h2: 'text-h2' }[size]
  return (
    <div className={className}>
      {n ? (
        <p className="mb-3.5 text-label uppercase text-[color:var(--fg-subtle)] opacity-55">{n}</p>
      ) : null}
      <span className="rule draw-x" aria-hidden="true" />
      <Tag
        id={id}
        className={cn('wipe mt-6 text-[color:var(--fg)]', sizeClass, hang && 'hang')}
      >
        {heading}
      </Tag>
    </div>
  )
}
