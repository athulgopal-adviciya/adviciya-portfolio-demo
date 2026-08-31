'use client'

import { useEffect, useRef, useState } from 'react'
import { useCalmMotion } from '@/hooks/useCalmMotion'
import {
  ANSWER_BOX,
  ART,
  CONVERGENCE,
  HERO_FIELD,
  HERO_TRACES,
  MARKER_X,
  YOUR_ROW,
} from '@/lib/motion/heroArt'

/**
 * THE HERO'S LIGHT LAYER.
 *
 * It draws nothing of its own. Every path here is a line the artwork underneath already
 * prints, read out of the PNG by `scripts/trace-hero-art.mjs`, so the lights travel the
 * drawing rather than a diagram laid over it. Drop this into any box carrying the artwork
 * at `aspect-[1659/948]` and it registers.
 *
 * WHAT IT SAYS, and the order matters because the order IS the argument:
 *   a scatter of faint lights sets off along the rows and most of them stop early;
 *   nine bright ones carry all the way through the bend into the answer;
 *   one crimson light — yours — runs its row and stops dead, far short of the block;
 *   the block resolves; and last, the gap your row never crossed is marked.
 *
 * THREE PHASES, and the phase is an attribute so the CSS owns every timing:
 *   (none)    the intro. It is the DEFAULT deliberately — the server-rendered HTML carries
 *             no attribute, so the sequence starts at first paint under the existing
 *             `html[data-motion='ready']` gate rather than waiting for hydration.
 *   ambient   a slow loop, set once the intro has played and had a moment to rest.
 *   rest      no animation at all. Set when the hero scrolls out of view, so ~30 dash
 *             animations are not repainting a box nobody is looking at, and left set under
 *             reduced motion.
 *
 * Everything animated starts at `opacity="0"` as an ATTRIBUTE, not in a keyframe: with no
 * JS, or under reduced motion, no animation ever runs and these simply never appear. That
 * is the correct fallback — the artwork underneath is already the finished picture, and the
 * two marks that carry meaning (the answer block and the gap) are the two that render
 * visible at rest.
 */

/** Delay between one bright light setting off and the next, during the intro. */
const TRACE_STAGGER = 0.035
/** When the bright lights set off, in seconds. */
const TRACE_AT = 0.46
/** When the faint field lights set off. They lead, so the bright ones cut through a field
 *  that is already moving rather than starting the motion themselves. */
const FIELD_AT = 0.3
/** Rough units-per-second, so a short row's light moves at the same SPEED as a long one's
 *  rather than the same duration — `pathLength` normalisation alone would make the short
 *  rows crawl and the long ones race. */
const FIELD_SPEED = 620
/** How long the ambient sweep takes to cross from the top line to the bottom one. Small
 *  against the 5s cycle on purpose: this is one wave tilting as it crosses, not a scatter. */
const SWEEP_TILT = 0.45

/**
 * Per-element timings travel as CUSTOM PROPERTIES, never as inline `animation-delay` /
 * `animation-duration`.
 *
 * That is not a style preference, it is the fix for the "sparking" the ambient loop used to
 * do. Inline styles outrank the stylesheet, so an inline `animationDuration` set for the
 * intro silently overrode the ambient rule's duration too: the short field rows kept their
 * ~0.4s intro duration and looped every 0.4s instead of every 5s, which is exactly what a
 * random scatter of sparks looks like. Handing the numbers over as variables lets each
 * phase's rule decide what to do with them.
 */
function vars(inDelay: number, inDur: number, y: number): React.CSSProperties {
  return {
    '--in-delay': `${inDelay.toFixed(3)}s`,
    '--in-dur': `${inDur.toFixed(2)}s`,
    // the ambient wave's tilt: ordered top to bottom, so it reads as one pass
    '--sweep-delay': `${((y / ART.h) * SWEEP_TILT).toFixed(3)}s`,
  } as React.CSSProperties
}

/** A journey's own row height, read back off the path's opening `M24 <y>`. */
const traceY = (d: string) => Number(d.slice(1).split(' ')[1])

/**
 * Every other measured row. The artwork has 42 rows that stop short and lighting all of
 * them buries the argument: if everything stops, your row stopping is not the thing the eye
 * picks out. Every other one keeps the field alive and top-to-bottom even.
 */
const FIELD = HERO_FIELD.filter((_, i) => i % 2 === 0)

type Phase = 'intro' | 'ambient' | 'rest'

export function HeroArtMarks() {
  const ref = useRef<SVGSVGElement>(null)
  const mode = useCalmMotion()
  const [inView, setInView] = useState(true)
  const [introDone, setIntroDone] = useState(false)

  // the intro is a page-load event, not a scroll one: it plays once and is never replayed
  useEffect(() => {
    const t = setTimeout(() => setIntroDone(true), 3700)
    return () => clearTimeout(t)
  }, [])

  // Same device as VideoBand: stop doing work the visitor cannot see. `rootMargin` starts
  // it slightly before the hero is back on screen so it is already running on arrival.
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setInView(e?.isIntersecting ?? true), {
      rootMargin: '15% 0px',
    })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const phase: Phase =
    mode === 'calm' || !inView ? 'rest' : introDone ? 'ambient' : 'intro'

  return (
    <svg
      ref={ref}
      viewBox={`0 0 ${ART.w} ${ART.h}`}
      // `intro` is the default and is expressed as the ABSENCE of the attribute, so the
      // server-rendered markup already matches it and hydration changes nothing.
      data-art-phase={phase === 'intro' ? undefined : phase}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    >
      {/* THE FIELD — rows that set off and do not make it. Faint, and each stops at the x
          its own row actually stops at, walked out of the image rather than assumed. */}
      <g fill="none" strokeLinecap="round" stroke="var(--fg)">
        {FIELD.map((row) => (
          <path
            key={row.y}
            data-art-field
            d={`M${MARKER_X} ${row.y} H${row.x1}`}
            pathLength="1000"
            opacity="0"
            strokeWidth="4"
            style={vars(
              FIELD_AT + (row.y / ART.h) * 0.9,
              (row.x1 - MARKER_X) / FIELD_SPEED,
              row.y,
            )}
          />
        ))}
      </g>

      {/* THE NINE THAT ARRIVE. Each is one journey — the marker column, its row, the bend,
          the convergence — so a light is watched all the way in rather than appearing
          mid-air halfway across.

          Two passes on the same geometry: a wide, nearly transparent glow and a crisp core.
          The glow is not only decoration. The traces sit within ~1 CSS px of the printed
          line at 1440 and a bare hairline would show that; a soft 14-unit pass gives the
          residual somewhere to hide. `stroke-dasharray`/`-dashoffset` are INHERITED SVG
          properties, so animating them on the wrapping <g> drives both passes in lockstep
          — they cannot drift apart the way two separately animated paths could. */}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round" stroke="var(--fg)">
        {HERO_TRACES.map((d, i) => (
          <g
            key={d}
            data-art-trace
            style={vars(TRACE_AT + i * TRACE_STAGGER, 1.5, traceY(d))}
          >
            <path d={d} pathLength="1000" strokeWidth="14" opacity="0.13" />
            <path d={d} pathLength="1000" strokeWidth="5" />
          </g>
        ))}
      </g>

      {/* YOUR ROW. The only crimson light, and the only one that stops. */}
      <path
        data-art-pulse
        d={`M${MARKER_X + 16} ${YOUR_ROW.y} H${YOUR_ROW.x1}`}
        pathLength="1000"
        opacity="0"
        fill="none"
        stroke="var(--accent)"
        strokeLinecap="round"
        strokeWidth="7"
        style={vars(0.62, 1.05, YOUR_ROW.y)}
      />

      {/* The arrival, at the measured point where the strands meet. One beat for all nine —
          they used to each end at this pixel within 0.3s of one another, which read as a
          blob rather than as an answer being assembled. */}
      <rect
        data-art-arrive
        x={CONVERGENCE.x - 9}
        y={CONVERGENCE.y - 9}
        width="18"
        height="18"
        opacity="0"
        fill="var(--fg)"
      />

      {/* The answer block, resolving after the lights land. */}
      <rect
        data-art-box
        x={ANSWER_BOX.x}
        y={ANSWER_BOX.y}
        width={ANSWER_BOX.w}
        height={ANSWER_BOX.h}
        fill="none"
        stroke="var(--fg-subtle)"
        strokeWidth="2"
      />

      {/* THE GAP, and it lands last. Your row stops at `YOUR_ROW.x1`; the strands meet at
          `CONVERGENCE.x`. Nothing marked that distance, so the row read as merely short
          rather than as unfinished. The opacity sits on the PATHS because the group is what
          fades from 0 to 1, and an opacity on the group would be overwritten by that. */}
      <g data-art-gap stroke="var(--accent)" strokeWidth="4">
        <path d={`M${YOUR_ROW.x1 + 32} 421 V456`} opacity="0.55" />
        <path d={`M${CONVERGENCE.x - 32} 421 V456`} opacity="0.55" />
      </g>
    </svg>
  )
}
