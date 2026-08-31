'use client'

import { useEffect, useState } from 'react'
import { SECTIONS } from '@/lib/constants'
import type { Zone } from '@/lib/constants'

/**
 * Scroll-spy for the header. IntersectionObserver, never scroll maths — it does
 * not re-render on every frame. Also reports the active section's ZONE, which is
 * what drives the header's ground and which logo it shows.
 */
export function useActiveSection(): { activeId: string; zone: Zone } {
  const [activeId, setActiveId] = useState<string>('')

  useEffect(() => {
    const els = SECTIONS.map((s) => document.getElementById(s.id)).filter(
      (el): el is HTMLElement => el !== null,
    )
    if (els.length === 0) return

    const visible = new Map<string, number>()
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) visible.set(e.target.id, e.intersectionRatio)
          else visible.delete(e.target.id)
        }
        if (visible.size === 0) return
        let bestId = ''
        let best = -1
        for (const [id, ratio] of visible) {
          if (ratio > best) { best = ratio; bestId = id }
        }
        if (bestId) setActiveId(bestId)
      },
      { rootMargin: '-45% 0px -45% 0px', threshold: [0, 0.25, 0.5, 0.75, 1] },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  const zone = (SECTIONS.find((s) => s.id === activeId)?.zone ?? 0) as Zone
  return { activeId, zone }
}
