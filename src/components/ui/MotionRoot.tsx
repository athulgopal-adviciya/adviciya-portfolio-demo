'use client'

import { useEffect, useState } from 'react'
import dynamic from 'next/dynamic'
import { useCalmMotion } from '@/hooks/useCalmMotion'

/**
 * THE MOTION GATE — decides whether the engine loads at all, and when.
 *
 * Everything below the fold is animated by MotionEngine. Sections stay React Server
 * Components and none of them was modified: the engine queries the DOM by stable semantic
 * selectors (`#statement .rule`, `.spread > div`) once it is live.
 *
 * THE LOADING CONTRACT (00-MOTION-SYSTEM.md §3.2) — all three rules matter:
 *
 *  1. `next/dynamic`, never a static import and never a bare `await import()` in an
 *     effect. The bare version still shipped GSAP as a 36KB <script async> in the initial
 *     set — measured, not assumed. See MotionEngine's header.
 *  2. Mounted only after `requestIdleCallback`, so the request never competes with
 *     `art-hero.jpg` for LCP.
 *  3. Never mounted at all under reduced motion. A calm visitor pays 0KB, not 37KB for a
 *     library that would immediately be told to do nothing.
 *
 * The hero is deliberately absent from all of this: it is CSS @keyframes in globals.css,
 * because both scroll triggers and hydration arrive too late to choreograph a page load.
 */
const MotionEngine = dynamic(() => import('./MotionEngine'), { ssr: false })

export function MotionRoot() {
  const mode = useCalmMotion()
  const [ready, setReady] = useState(false)

  useEffect(() => {
    // No cleanup of `ready` needed on a flip to calm: the render below returns null for
    // calm regardless, which unmounts MotionEngine and runs its ctx.revert().
    if (mode === 'calm') return

    const hasIdle = typeof window.requestIdleCallback === 'function'
    const handle: number = hasIdle
      ? window.requestIdleCallback(() => setReady(true), { timeout: 2500 })
      : window.setTimeout(() => setReady(true), 400)

    return () => {
      if (hasIdle) window.cancelIdleCallback(handle)
      else window.clearTimeout(handle)
    }
  }, [mode])

  if (mode === 'calm' || !ready) return null
  return <MotionEngine />
}
