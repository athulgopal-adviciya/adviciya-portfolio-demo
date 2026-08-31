import { ZONE_GROUND } from '@/lib/constants'
import type { Zone } from '@/lib/constants'

/**
 * The 120px gradient band between two zones. Carries no content — the tonal change is
 * felt rather than stepped, and it replaces the sections' padding rather than adding to it.
 *
 * It now carries one piece of motion, and only one. The `[data-bridge-ext]` span holds the
 * same gradient in an 80px-oversized box; fading it in across the band's own scroll range
 * stretches the perceived ramp from 120px to ~280px without moving a single pixel of
 * layout. The band is also where the page changes gear: crossing one writes `data-zone` on
 * <html>, and the timing tokens scoped to it are what make the page's motion pacing match
 * whichever zone is now on screen (lib/motion/sections.ts, globals.css).
 *
 * The span starts at opacity 0 ungated — the one element in the system allowed to, because
 * it is purely decorative: if it never fades in, the visitor sees the original 120px
 * gradient, which is the design that shipped.
 *
 * `from`/`to` are ZONE NUMBERS, not hex — `zoneBridges()` in lib/motion/sections.ts reads
 * them straight off this node's `data-from-zone`/`data-to-zone` (task 03) instead of
 * guessing the target zone from the bridge's position in the page, which is what let the
 * page assume every bridge steps the zone forward by exactly one.
 */
export function ZoneBridge({ from, to }: { from: Zone; to: Zone }) {
  const gradient = `linear-gradient(to bottom, ${ZONE_GROUND[from]}, ${ZONE_GROUND[to]})`
  return (
    <div
      aria-hidden="true"
      data-from-zone={from}
      data-to-zone={to}
      /**
       * `-my-[60px]` is what makes the header comment true. The band is 120px tall and sat
       * BETWEEN two 80px section paddings, so every zone change opened a 280px hole against
       * the 160px that separates any other two sections. Pulling 60px back at each end
       * makes the band consume zero flow height: 80 + 0 + 80 = the standard 160px.
       *
       * The gradient still paints its full 120px, overlapping 60px into each neighbour's
       * padding — which is empty, and which begins and ends on exactly the ground colour
       * that neighbour already has, so the overlap is invisible.
       */
      className="relative -my-[60px] h-bridge w-full"
      style={{ background: gradient }}
    >
      <span
        data-bridge-ext
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -inset-y-20 opacity-0"
        style={{ background: gradient }}
      />
    </div>
  )
}
