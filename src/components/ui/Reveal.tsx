'use client'

import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

/**
 * The reveal wrapper. It applies a class and nothing else — no JavaScript per element, and
 * content is server-rendered and present in the DOM at all times.
 *
 * `kind` is now OPTIONAL and defaults to no class. GSAP (lib/motion/sections.ts) drives
 * these elements by semantic selector, so a wrapper that only needs to be a hook does not
 * need a CSS animation too — and must not have one, because a CSS animation would override
 * the transform GSAP writes to it.
 *
 * `'rv'` was removed with the class itself: 20px of travel over `entry 4% cover 30%` was
 * below the perceptual floor and carried no stagger, which is why the page looked static.
 *
 * There is deliberately NO `delay` prop: passing a sibling `transition` beside a variant
 * silently discarded its duration and easing, which was one of the three reasons the first
 * build's motion was invisible. Sequencing lives in the motion layer instead.
 */
type Kind = 'wipe' | 'glow' | 'glowl' | 'zoom' | 'lift' | 'spread' | 'draw-x' | 'draw-y'

export function Reveal({
  children,
  kind,
  as: Tag = 'div',
  className,
}: {
  children: ReactNode
  kind?: Kind
  as?: 'div' | 'p' | 'span' | 'ul' | 'ol' | 'li'
  className?: string
}) {
  return <Tag className={cn(kind, className)}>{children}</Tag>
}
