'use client'

import { useEffect, type RefObject } from 'react'

/**
 * MOTION LAYER 2 — the fallback, and only the fallback.
 *
 * This module is the ONLY thing that imports GSAP, and it is loaded through
 * `next/dynamic` from `Draw` exclusively when the browser lacks
 * `animation-timeline: view()` — Safari today. A plain dynamic import inside a
 * hook was not enough: the bundler still emitted the chunk into the initial
 * script set, so every visitor paid 317KB for a fallback most never run.
 */
export default function GsapDraw({ target }: { target: RefObject<HTMLElement | null> }) {
  useEffect(() => {
    const el = target.current
    if (!el) return
    const paths = Array.from(el.querySelectorAll<SVGGeometryElement>('[data-draw]'))
    if (paths.length === 0) return

    let cancelled = false
    let revert: (() => void) | undefined

    void (async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([
        import('gsap'),
        import('gsap/ScrollTrigger'),
      ])
      if (cancelled) return
      gsap.registerPlugin(ScrollTrigger)

      const ctx = gsap.context(() => {
        paths.forEach((p) => {
          const len = typeof p.getTotalLength === 'function' ? p.getTotalLength() : 1400
          gsap.fromTo(
            p,
            { strokeDasharray: len, strokeDashoffset: len },
            {
              strokeDashoffset: 0,
              ease: 'none',
              scrollTrigger: { trigger: el, start: 'top 85%', end: 'bottom 55%', scrub: 0.4 },
            },
          )
        })
      }, el)
      revert = () => ctx.revert()
    })()

    return () => {
      cancelled = true
      revert?.()
    }
  }, [target])

  return null
}
