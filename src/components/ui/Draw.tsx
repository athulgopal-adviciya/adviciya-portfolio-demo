'use client'

import { useRef, useSyncExternalStore, type ReactNode } from 'react'
import dynamic from 'next/dynamic'
import { useCalmMotion } from '@/hooks/useCalmMotion'

/**
 * Wraps a figure so its `[data-draw]` paths draw with scroll.
 *
 * Layer 1 — CSS `animation-timeline: view()` (globals.css `.dr`) — carries this
 * wherever it is supported, off the main thread and at no JavaScript cost.
 * Layer 2 — GSAP ScrollTrigger — is fetched ONLY where layer 1 is missing, which is
 * why it sits behind `next/dynamic` and a feature check rather than a bare
 * `import()` inside a hook. A plain dynamic import was not enough: the bundler
 * still emitted GSAP into the initial script set, so every visitor paid 317KB for
 * a fallback most never run.
 *
 * Under reduced motion neither layer runs and the paths render fully drawn.
 */
const GsapDraw = dynamic(() => import('./GsapDraw'), { ssr: false })

const noop = () => () => {}
const supportsTimeline = () =>
  typeof CSS !== 'undefined' &&
  typeof CSS.supports === 'function' &&
  CSS.supports('animation-timeline', 'view()')

export function Draw({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const mode = useCalmMotion()

  // read as external state rather than set in an effect: the server must answer
  // "supported" so nothing is requested during SSR, and the client corrects it on
  // hydration without a render loop
  const supported = useSyncExternalStore(noop, supportsTimeline, () => true)
  const needsFallback = mode === 'full' && !supported

  return (
    <div ref={ref} className={className ? `dr ${className}` : 'dr'}>
      {children}
      {needsFallback ? <GsapDraw target={ref} /> : null}
    </div>
  )
}
