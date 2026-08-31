/**
 * MOTION TOKENS — the single source for every duration, distance and easing.
 *
 * Transcribed from `site/animation/00-MOTION-SYSTEM.md` §4–5. A section may pick a
 * token; it may not invent a value. That rule is what stops the page turning back into
 * fourteen independent animation demos with fourteen different clocks.
 */

/** Easing. GSAP names on the left, the CSS equivalent in the comment. */
export const EASE = {
  /** cubic-bezier(0.16, 1, 0.3, 1) — the default entrance. Also `--ease-entrance`. */
  enter: 'expo.out',
  /** cubic-bezier(0.22, 1, 0.36, 1) — masked line reveals; less abrupt at the top. */
  mask: 'power4.out',
  /** cubic-bezier(0.33, 1, 0.68, 1) — media scale settles, so an image never snaps. */
  settle: 'power2.out',
  /** cubic-bezier(0.4, 0, 0.2, 1) — interactions only. Also `--ease-standard`. */
  standard: 'power2.inOut',
  /** Linear. MANDATORY for every scrub: an eased scrub feels broken under manual scroll. */
  scrub: 'none',
} as const

/** Duration, in seconds. */
export const DUR = {
  xs: 0.2,
  s: 0.34,
  m: 0.58,
  l: 0.78,
  xl: 0.96,
} as const

/** Travel distance, in px. Every value clears the brief's 24–40px floor for text. */
export const TRAVEL = {
  /** masked headline lines */
  line: 40,
  /** lead paragraphs, pull quotes, statements */
  lead: 32,
  /** body copy blocks */
  body: 24,
  /** labels, numerals, captions */
  meta: 18,
  /** total parallax travel inside a fixed frame (-28 -> +28) */
  media: 56,
} as const

/** Stagger interval, in seconds. */
export const STAGGER = {
  tight: 0.06,
  base: 0.09,
  wide: 0.13,
  slow: 0.16,
} as const

/**
 * Zone personalities (§5). Originally the page only lightened, so this ladder doubled as an
 * acceleration curve. Task 03 made the chunks alternate black/white instead — each zone
 * still has its own pacing below, but a section now picks its personality by which chunk
 * it's in, not by how far down the page it sits.
 *
 *   zone 0  black     cinematic, long holds, deep travel
 *   zone 1  deep      weighty but moving (unused by any section since task 03; kept for
 *                     a future in-between chunk)
 *   zone 2  daylight  crisp, precise, businesslike (unused by any section since task 03;
 *                     kept for the same reason)
 *   zone 3  white     quiet and quick; the argument is made, get out of the way
 */
export type Zone = 0 | 1 | 2 | 3

export const ZONE = {
  0: { dur: 0.86, stagger: STAGGER.wide, travel: TRAVEL.line, lead: 0.78, body: 0.78 },
  1: { dur: 0.78, stagger: STAGGER.wide, travel: 36, lead: 0.72, body: 0.72 },
  2: { dur: 0.62, stagger: STAGGER.base, travel: 32, lead: 0.62, body: 0.62 },
  3: { dur: 0.52, stagger: STAGGER.tight, travel: 28, lead: 0.52, body: 0.52 },
} as const satisfies Record<Zone, { dur: number; stagger: number; travel: number; lead: number; body: number }>

/**
 * Shared ScrollTrigger defaults.
 *
 * `once` + `fastScrollEnd` together are what prevent the failure the brief names: a user
 * who flings past a section must never find it blank or stuck half-animated. ScrollTrigger
 * still fires onEnter when a single frame jumps the whole range, and fastScrollEnd then
 * snaps the tween to its end state rather than leaving it mid-flight.
 */
export const ENTER_TRIGGER = {
  once: true,
  fastScrollEnd: 800,
} as const

/** Mobile breakpoint. One value, used by gsap.matchMedia everywhere. */
export const MOBILE = '(max-width: 767px)'
export const DESKTOP = '(min-width: 768px)'
