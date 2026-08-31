/**
 * SECTION TIMELINES — every section from §02 to §14.
 *
 * Each function is called from inside MotionEngine's `gsap.context`, so nothing here needs
 * its own teardown: `ctx.revert()` kills every tween and ScrollTrigger created below and
 * restores the inline styles they set.
 *
 * These read the DOM by stable SEMANTIC selectors — `#statement .rule`, `.spread > div`,
 * `#method ol > li`. That is deliberate: it keeps every section a React Server Component,
 * so not one line of Intro/Statement/SeoAeo/... had to change. Do not switch these to
 * Tailwind utility classes, which are layout decisions and will move.
 *
 * §01 Intro is NOT here. The hero is CSS @keyframes in globals.css, because scroll- and
 * hydration-driven animation both arrive too late to choreograph a page load.
 *
 * Numbers come from site/animation/*.md. A section may pick a token; it may not invent a
 * value. Where a literal appears it is because that section's file argues for it.
 */

import type { gsap as GsapType } from 'gsap'
import type { ScrollTrigger as ScrollTriggerType } from 'gsap/ScrollTrigger'
import { DUR, EASE, ENTER_TRIGGER, STAGGER, TRAVEL, ZONE, type Zone } from './tokens'
import { splitAll, type SplitResult } from './splitLines'

type Gsap = typeof GsapType
export type Ctx = { gsap: Gsap; ScrollTrigger: typeof ScrollTriggerType; isMobile: boolean }
type Splits = SplitResult[]

const q = <T extends HTMLElement>(sel: string, root: ParentNode = document) =>
  root.querySelector<T>(sel)
const qa = <T extends HTMLElement>(sel: string, root: ParentNode = document) =>
  Array.from(root.querySelectorAll<T>(sel))

/** Only elements that are actually on screen — `hidden md:block` twins must not animate. */
const visible = (el: HTMLElement | null): el is HTMLElement =>
  !!el && el.offsetParent !== null && el.getClientRects().length > 0

/* ========================================================================== */
/* SHARED TREATMENTS (00-MOTION-SYSTEM.md §11)                                */
/* ========================================================================== */

/** Draw a rule/hairline from its left edge. */
function drawX(g: Gsap, el: HTMLElement | null, duration: number, at: number, tl?: gsap.core.Timeline) {
  if (!el) return
  const vars = { scaleX: 0, transformOrigin: 'left center', duration, ease: EASE.enter }
  if (tl) tl.from(el, vars, at)
  else g.from(el, vars)
}

/** A block-level rise. Body copy is never masked (§6) — this is what it gets instead. */
function rise(
  tl: gsap.core.Timeline,
  el: HTMLElement | HTMLElement[] | null,
  y: number,
  duration: number,
  at: number,
  stagger = 0,
) {
  if (!el || (Array.isArray(el) && el.length === 0)) return
  tl.from(el, { y, opacity: 0, duration, ease: EASE.enter, stagger }, at)
}

/**
 * Split an element into per-line masks and rise them.
 * Opacity resolves over the first half of the travel, so a line is solid while it is still
 * moving — arriving at opacity 1 exactly as it stops reads as a fade, not an emergence.
 */
function maskLines(
  { gsap: g }: Ctx,
  tl: gsap.core.Timeline,
  el: HTMLElement | null,
  splits: Splits,
  y: number,
  duration: number,
  stagger: number,
  at: number,
) {
  if (!el) return
  const split = splitAll([el])
  splits.push(split)
  tl.from(
    split.lines,
    {
      y,
      opacity: 0,
      duration,
      ease: EASE.mask,
      stagger,
      onComplete: () => g.set(split.lines, { willChange: 'auto' }),
    },
    at,
  )
}

/**
 * The section opener: numeral, then the 56x3 rule drawing from its left edge, then the
 * heading rising line by line. Three beats, always this order.
 */
function sectionHeader(
  ctx: Ctx,
  tl: gsap.core.Timeline,
  root: HTMLElement,
  zone: Zone,
  splits: Splits,
  at = 0,
) {
  const z = ZONE[zone]
  const stagger = ctx.isMobile ? STAGGER.base : z.stagger
  const numeral = q('p.text-label', root)
  if (numeral) rise(tl, numeral, TRAVEL.meta, DUR.s, at)
  drawX(ctx.gsap, q('.rule', root), DUR.m, at + 0.06, tl)
  maskLines(ctx, tl, q<HTMLElement>('h1, h2', root), splits, z.travel, z.dur, stagger, at + 0.2)
}

/**
 * A pull quote. The accent border is a 3px CSS border and cannot be scaled on its own
 * without a pseudo-element, so the quote is clipped from the top instead: the border is
 * revealed downward as the clip opens, which reads as the mark being drawn, and the lines
 * rise inside it. The border always precedes the text.
 */
function pullQuote(ctx: Ctx, tl: gsap.core.Timeline, el: HTMLElement | null, zone: Zone, splits: Splits, at: number) {
  if (!el) return
  tl.fromTo(
    el,
    { clipPath: 'inset(0 0 100% 0)' },
    { clipPath: 'inset(0 0 -20% 0)', duration: DUR.m, ease: EASE.enter },
    at,
  )
  maskLines(ctx, tl, el, splits, TRAVEL.lead, ZONE[zone].lead, STAGGER.base, at + 0.13)
}

/**
 * MediaPlate: the frame un-crops while the inner image settles out of a slight zoom.
 * `from` lets §04 open from the left and §11 open from the centre.
 */
function plateReveal(
  ctx: Ctx,
  plate: HTMLElement | null,
  duration: number,
  start: string,
  from: string = 'inset(0 0 100% 0)',
) {
  if (!visible(plate)) return
  const img = q<HTMLElement>('img', plate)
  const tl = ctx.gsap.timeline({ scrollTrigger: { trigger: plate, start, ...ENTER_TRIGGER } })
  tl.fromTo(
    plate,
    { clipPath: from },
    {
      clipPath: 'inset(0 0 0 0)',
      duration,
      ease: EASE.mask,
      onStart: () => ctx.gsap.set(plate, { willChange: 'clip-path' }),
      onComplete: () => ctx.gsap.set(plate, { willChange: 'auto' }),
    },
    0,
  )
  if (img) tl.from(img, { scale: 1.12, duration, ease: EASE.settle }, 0)
  return tl
}

/** Frame fixed, image drifts. This is why a plate contributes nothing to CLS. */
function parallax(ctx: Ctx, plate: HTMLElement | null, amount = TRAVEL.media / 2) {
  if (!visible(plate)) return
  const img = q<HTMLElement>('img', plate)
  if (!img) return
  // Measure the REAL overflow rather than assuming a percentage: `.pl` gives 11% of frame
  // height each way, `.pl-deep` gives 35%. offsetHeight is used deliberately — it is the
  // layout height, so a reveal's `scale` cannot inflate the reading the way a
  // getBoundingClientRect would. Drift past the slack and an empty band of `--surface` is
  // dragged in behind the image, so this clamps rather than trusting the caller: plate
  // heights are viewport-dependent and a value safe at 1440 can overrun at 1024.
  const slack = (img.offsetHeight - plate.offsetHeight) / 2 - 2
  const a = Math.min(ctx.isMobile ? amount / 2 : amount, Math.max(0, slack))
  // One plate's parallax scrub is decorative, not load-bearing — it must never be able to
  // take the rest of the page's motion down with it. Root cause (confirmed, task 07): a
  // stale ScrollTrigger left behind by a dev-mode remount, sitting in ScrollTrigger's own
  // page-level registry, corrupting a later unrelated `.create()`/`.refresh()` call's
  // internal sort. Fixed at the source in MotionEngine.tsx (`ScrollTrigger.getAll().forEach
  // (t => t.kill())` before this effect creates anything). This try/catch stays as a second
  // line of defence — but does NOT log to console any more: a caught-and-logged Error still
  // prints its original stack trace, which looks identical to an uncaught crash and was
  // being mistaken for one, repeatedly, even though it was already contained.
  try {
    ctx.gsap.fromTo(
      img,
      { y: -a },
      {
        y: a,
        ease: EASE.scrub,
        scrollTrigger: { trigger: plate, start: 'top bottom', end: 'bottom top', scrub: 0.5 },
      },
    )
  } catch {
    // silently skip this one plate's drift — see comment above
  }
}

/** Draw `[data-draw]` paths from their real length. `.dr`'s hardcoded 1400 is wrong. */
function drawPaths(
  ctx: Ctx,
  paths: SVGGeometryElement[],
  duration: number,
  at: number,
  stagger: number,
  tl: gsap.core.Timeline,
) {
  paths.forEach((p, i) => {
    const len = typeof p.getTotalLength === 'function' ? p.getTotalLength() : 400
    tl.fromTo(
      p,
      { strokeDasharray: len, strokeDashoffset: len },
      { strokeDashoffset: 0, duration, ease: EASE.scrub },
      at + i * stagger,
    )
  })
}

/**
 * A Slot. §06 `open` and §09 `empty`/`taken` share these numbers EXACTLY — Slot.tsx:13
 * warns that if they drift the pairing stops reading. What differs is only what happens
 * after: §06 holds a ring open with a dot arriving into it, §09 holds a dashed one and
 * nothing arrives (except the last, filled the same way §06's dot would fill).
 *
 * Task 08 — every row's RING now arrives too, not only `open`'s inner dot. Before this the
 * four Questions rings were simply always there from first paint, so only the last row
 * (the filled one) ever visibly did anything on scroll — three of the four rows looked
 * static, which read as "the effect wasn't applied" even though the dot animation itself
 * was correct. Now every ring pops in on its own row's scroll trigger, one at a time as
 * the reader descends, and for `open` specifically the separate inner dot follows shortly
 * after, arriving INTO the ring that just appeared. `taken`'s ring IS the filled dot (one
 * element, not two — see Slot.tsx), so it gets the one ring pop only, never animated twice.
 * `empty` rows still end at the same resting state as before (a plain dashed ring, nothing
 * inside): only the ring now has an entrance, nothing is added to what an empty row holds.
 */
function slot(ctx: Ctx, tl: gsap.core.Timeline, slotEl: HTMLElement | null, at: number) {
  if (!slotEl) return
  const mark = q<HTMLElement>('.slot-mark', slotEl)
  if (mark) {
    tl.from(mark, { opacity: 0, scale: 0.6, transformOrigin: 'center', duration: DUR.m, ease: EASE.enter }, at)
  }
  // only `open`'s dot is a separate element from the ring — `taken`'s fill already
  // animated above as `mark` itself, so it is deliberately excluded here
  const dot = q<HTMLElement>('.slot-dot', slotEl)
  if (dot) {
    tl.from(dot, { opacity: 0, scale: 0.3, y: -10, transformOrigin: 'center', duration: DUR.m, ease: EASE.enter }, at + 0.16)
  }
}

/**
 * Body copy resolves in TONE, never in opacity and never behind a mask — it stays legible
 * at every point in the animation. The CSS `.glow` rules only ever ran in Chromium; this
 * gives every browser the same treatment from one source of truth.
 */
export function glowTracks({ gsap: g }: Ctx) {
  qa<HTMLElement>('.glow, .glowl').forEach((el) => {
    const from = el.classList.contains('glowl') ? '#a29b94' : '#6e6862'
    // BUG-001. This read `getComputedStyle(el).color` on the assumption that it resolved
    // the zone's --fg-muted. It does not: none of these paragraphs sets a colour of its
    // own, so the cascade fell all the way through to `body { color: #f7f5f3 }` — the
    // zone-0 WHITE — and every paragraph in the light zones was scrubbed to white on
    // white as you scrolled. Read the zone's own custom property, which is what the CSS
    // keyframes target as well, so both engines land on the same colour.
    const cs = getComputedStyle(el)
    const to = cs.getPropertyValue('--fg-muted').trim() || cs.color
    g.fromTo(
      el,
      { color: from },
      {
        color: to,
        ease: EASE.scrub,
        scrollTrigger: { trigger: el, start: 'top 84%', end: 'top 40%', scrub: 0.8 },
      },
    )
  })
}

/* ========================================================================== */
/* §02 STATEMENT — zone 0                                                     */
/* ========================================================================== */

/**
 * The page's ONLY line-by-line body reveal, and the exception is earned: a single paragraph
 * alone in its section with no heading, media or CTA competing for the eye, so pacing the
 * read IS the composition. Do not copy this recipe forward.
 */
export function statement(ctx: Ctx, splits: Splits) {
  const { gsap: g, isMobile } = ctx
  const root = q<HTMLElement>('#statement')
  if (!root) return

  g.from(q('.h-px', root)!, {
    scaleX: 0,
    transformOrigin: 'left center',
    duration: 0.86,
    ease: EASE.enter,
    scrollTrigger: { trigger: root, start: 'top 88%', ...ENTER_TRIGGER },
  })
  g.from(q('.rule', root)!, {
    scaleX: 0,
    transformOrigin: 'left center',
    duration: DUR.m,
    ease: EASE.enter,
    scrollTrigger: { trigger: root, start: 'top 82%', ...ENTER_TRIGGER },
  })

  const para = q<HTMLElement>('p.glow', root)
  if (para) {
    const tl = g.timeline({ scrollTrigger: { trigger: root, start: 'top 78%', ...ENTER_TRIGGER } })
    // mobile wraps this to 9-10 lines; 32px at 90ms across ten of them reads as churn
    maskLines(
      ctx,
      tl,
      para,
      splits,
      isMobile ? TRAVEL.body : TRAVEL.lead,
      isMobile ? DUR.m : DUR.l,
      isMobile ? STAGGER.tight : STAGGER.base,
      0,
    )
  }
}

/* ========================================================================== */
/* §03 SEO / AEO — zone 0. The comparison, performed.                         */
/* ========================================================================== */

/**
 * The signature moment: the two panels start 34px INWARD, overlapping where the divider
 * will be, and separate outward to their grid positions. The crimson divider then draws
 * down through the gap they opened. Panels first, line second — reversing that order turns
 * a comparison into a decoration.
 */
export function seoAeo(ctx: Ctx, splits: Splits) {
  const { gsap: g, isMobile } = ctx
  const root = q<HTMLElement>('#seo-aeo')
  if (!root) return

  g.from(q('.h-px', root)!, {
    scaleX: 0,
    transformOrigin: 'left center',
    duration: 0.86,
    ease: EASE.enter,
    scrollTrigger: { trigger: root, start: 'top 90%', ...ENTER_TRIGGER },
  })

  const header = q<HTMLElement>('.grid-12 > div:first-child', root)
  if (header) {
    const tl = g.timeline({ scrollTrigger: { trigger: root, start: 'top 80%', ...ENTER_TRIGGER } })
    sectionHeader(ctx, tl, header, 0, splits)
    rise(tl, q<HTMLElement>('p.glow', header), TRAVEL.lead, DUR.l, 0.62)
    pullQuote(ctx, tl, q<HTMLElement>('p.wipe', root), 0, splits, 0.7)
  }

  const spread = q<HTMLElement>('.spread', root)
  if (spread) {
    const panels = qa<HTMLElement>(':scope > div', spread)
    const centre = q<HTMLElement>(':scope > span', spread)
    const tl = g.timeline({
      // 72% is late on purpose: the panels must be FULLY in view before they separate, or
      // the outward travel is cropped by the fold and reads as a plain fade.
      scrollTrigger: { trigger: spread, start: 'top 72%', ...ENTER_TRIGGER },
    })
    rise(tl, q<HTMLElement>('p.text-small', root), TRAVEL.meta, 0.52, 0)
    if (panels[0] && panels[1]) {
      if (isMobile) {
        // Below `md` the panels stack, so horizontal separation is meaningless. The IDEA
        // survives in the axis the layout actually uses: two things parting, line between.
        rise(tl, panels[0], 28, 0.86, 0.2)
        rise(tl, panels[1], 28, 0.86, 0.34)
      } else {
        tl.from(panels[0], { x: 34, opacity: 0, duration: 0.86, ease: EASE.enter }, 0.2)
        tl.from(panels[1], { x: -34, opacity: 0, duration: 0.86, ease: EASE.enter }, 0.2)
      }
    }
    if (centre) {
      tl.from(
        centre,
        {
          scaleX: isMobile ? 0 : 1,
          scaleY: isMobile ? 1 : 0,
          transformOrigin: isMobile ? 'left center' : 'center top',
          duration: 0.72,
          ease: EASE.enter,
        },
        isMobile ? 0.48 : 0.42,
      )
    }
    // the two questions never arrive together — SEO reads ~120ms before AEO
    qa<HTMLElement>('p.text-statement', spread).forEach((p, i) => {
      tl.from(p, { opacity: 0, duration: DUR.m, ease: EASE.enter }, 0.5 + i * 0.12)
    })
  }

  // replaces the deleted `.lift` nth-child hack with a real stagger
  const lift = q<HTMLElement>('.lift', root)
  if (lift) {
    // Only the paragraphs ride the row's trigger. The plate is `self-end` inside a 120vh
    // row, so by the time the row's top crosses 76% the plate is still a screen below the
    // fold — on the shared trigger it animated in completely unseen.
    g.from(qa<HTMLElement>(':scope > p', lift), {
      y: TRAVEL.body,
      opacity: 0,
      duration: DUR.l,
      ease: EASE.enter,
      stagger: isMobile ? STAGGER.base : STAGGER.wide,
      scrollTrigger: { trigger: lift, start: 'top 76%', ...ENTER_TRIGGER },
    })
    // the plate reveals against itself, as it climbs into place beside the pinned text
    plateReveal(ctx, q<HTMLElement>('.media-frame', lift), DUR.l, 'top 88%')
    // The tall 4/5 plate is `.pl-deep`, so it has ~35% of frame height of travel each way
    // (~140px at 1440) instead of the usual 11%. The two paragraphs beside it are short and
    // sit still at the top of the row, so this column is the only thing carrying motion
    // here — the image visibly scrolls inside a frame that never moves. parallax() clamps
    // to the measured slack, so this large number cannot overrun at a smaller viewport.
    parallax(ctx, q<HTMLElement>('.media-frame', lift), 140)
  }
}

/* ========================================================================== */
/* §04 UNDERSTOOD — zone 0. The page's only scrub-driven mechanism.           */
/* ========================================================================== */

/**
 * The pipeline is SCRUBBED: the reader's own scroll pushes the question along the line, so
 * the mechanism is something they perform rather than watch. Node markers, numerals and act
 * lines fire FROM SCRUB PROGRESS, not from their own triggers — the caption is the node's
 * own label arriving with the node, and that synchronisation is the entire section.
 */
export function understood(ctx: Ctx, splits: Splits) {
  const { gsap: g, isMobile } = ctx
  const root = q<HTMLElement>('#understood')
  if (!root) return

  g.from(q('.h-px', root)!, {
    scaleX: 0,
    transformOrigin: 'left center',
    duration: 0.86,
    ease: EASE.enter,
    scrollTrigger: { trigger: root, start: 'top 90%', ...ENTER_TRIGGER },
  })

  const grids = qa<HTMLElement>('.grid-12', root)
  const header = grids[0] ? q<HTMLElement>(':scope > div:first-child', grids[0]) : null
  if (header) {
    const tl = g.timeline({ scrollTrigger: { trigger: root, start: 'top 79%', ...ENTER_TRIGGER } })
    sectionHeader(ctx, tl, header, 0, splits)
    rise(tl, q<HTMLElement>('p.glow', header), TRAVEL.lead, DUR.l, 0.64)
    rise(tl, q<HTMLElement>(':scope > div:last-child p.glow', grids[0]!), TRAVEL.body, DUR.l, 0.78)
    pullQuote(ctx, tl, q<HTMLElement>('p.wipe', grids[0]!), 0, splits, 0.9)
  }

  const figure = q<HTMLElement>('figure', root)
  const svg = figure ? q<SVGSVGElement & HTMLElement>('svg', figure) : null

  // the sentence explaining the drawing must be readable before the drawing starts moving
  const figIntro = q<HTMLElement>('.mt-20 > p.glow', root)
  if (figIntro) {
    const tl = g.timeline({ scrollTrigger: { trigger: figure ?? root, start: 'top 84%', ...ENTER_TRIGGER } })
    rise(tl, figIntro, TRAVEL.lead, DUR.l, 0)
  }

  if (figure && svg) {
    const groups = qa<HTMLElement>(':scope > g', svg)
    const grey = groups[0] ? (qa(':scope > [data-draw]', groups[0]) as unknown as SVGGeometryElement[]) : []
    const accent = groups[1] ? (qa(':scope > [data-draw]', groups[1]) as unknown as SVGGeometryElement[]) : []
    const rects = qa<HTMLElement>(':scope > rect', svg)
    const texts = qa<HTMLElement>(':scope > text', svg)
    const acts = qa<HTMLElement>('.lift > p', figure)

    // rect order in Understood.tsx: 1 = question box, 2-4 = node markers, 5 = answer box,
    // 6 = the filled mark INSIDE the answer box
    const markers = rects.slice(1, 4)
    const answerBox = rects[4]
    // BUG-002 C2 — the drawing's three labels are gone, so `text` is now the 01/02/03
    // numerals and nothing else. What the labels used to resolve at the end of the scrub
    // is now the filled mark inside the answer box and the rule leaving it: the answer
    // arrives, and this time there is something in it.
    const numerals = texts.slice(0, 3)
    const answerFill = [rects[5], q<HTMLElement>(':scope > path', svg)].filter(Boolean) as HTMLElement[]

    g.set([...markers, ...numerals, ...acts, ...answerFill, answerBox].filter(Boolean), {
      opacity: 0,
    })
    g.set(markers, { transformBox: 'fill-box', transformOrigin: 'center', scale: 0 })

    // the input: the empty entry block slides in from the left
    const input = [rects[0]].filter(Boolean) as HTMLElement[]
    const entry = g.timeline({ scrollTrigger: { trigger: figure, start: 'top 84%', ...ENTER_TRIGGER } })
    if (input.length) entry.from(input, { x: -20, opacity: 0, duration: DUR.m, ease: EASE.enter }, 0.16)

    // ---- the scrub ----
    const all = [...grey, ...accent]
    const lens = new Map<SVGGeometryElement, number>()
    all.forEach((p) => lens.set(p, typeof p.getTotalLength === 'function' ? p.getTotalLength() : 400))
    all.forEach((p) => g.set(p, { strokeDasharray: lens.get(p), strokeDashoffset: lens.get(p) }))

    // interleave: grey 1, accent 1, grey 2, accent 2, grey 3, accent 3
    const order: SVGGeometryElement[] = []
    for (let i = 0; i < 3; i++) {
      if (grey[i]) order.push(grey[i]!)
      if (accent[i]) order.push(accent[i]!)
    }

    // events fire from progress, not from their own triggers
    const events: { at: number; fired: boolean; run: () => void }[] = [
      { at: 0.22, fired: false, run: () => popNode(0) },
      { at: 0.48, fired: false, run: () => popNode(1) },
      { at: 0.74, fired: false, run: () => popNode(2) },
      {
        at: 0.92,
        fired: false,
        run: () => {
          const t = g.timeline()
          if (answerBox) t.to(answerBox, { opacity: 1, duration: 0.62, ease: EASE.enter }, 0)
          if (answerBox) t.from(answerBox, { scaleX: 0.6, transformBox: 'fill-box', transformOrigin: 'left center', duration: 0.62, ease: EASE.enter }, 0)
          answerFill.forEach((el, i) => {
            t.to(el, { opacity: i === 0 ? 1 : 0.45, duration: 0.5, ease: EASE.enter }, 0.1 + i * 0.08)
          })
        },
      },
    ]

    function popNode(i: number) {
      const t = g.timeline()
      if (markers[i]) t.to(markers[i]!, { opacity: 1, scale: 1, duration: 0.3, ease: EASE.enter }, 0)
      if (numerals[i]) t.to(numerals[i]!, { opacity: 1, y: 0, duration: 0.34, ease: EASE.enter }, 0.08)
      if (numerals[i]) t.from(numerals[i]!, { y: 14, duration: 0.34, ease: EASE.enter }, 0.08)
      // On desktop the act line sits UNDER its node, so it arrives with the node. On mobile
      // the grid collapses and a caption 200px below its node reads as unrelated, so the
      // act lines are a plain stagger instead (see the isMobile branch below).
      if (!isMobile && acts[i]) t.to(acts[i]!, { opacity: 1, y: 0, duration: DUR.m, ease: EASE.enter }, 0.08)
      if (!isMobile && acts[i]) t.from(acts[i]!, { y: TRAVEL.body, duration: DUR.m, ease: EASE.enter }, 0.08)
    }

    const proxy = { p: 0 }
    g.to(proxy, {
      p: 1,
      ease: EASE.scrub,
      scrollTrigger: {
        trigger: figure,
        start: isMobile ? 'top 74%' : 'top 68%',
        end: isMobile ? 'top 30%' : 'top 22%',
        scrub: 0.5,
        onUpdate: (self) => {
          const prog = self.progress
          order.forEach((p, i) => {
            const seg = 1 / order.length
            const local = Math.min(1, Math.max(0, (prog - i * seg) / seg))
            g.set(p, { strokeDashoffset: (lens.get(p) ?? 0) * (1 - local) })
          })
          // fire EVERY unfired event behind current progress, not just the nearest — a
          // single frame can jump the whole range and must not skip a caption
          for (const e of events) {
            if (!e.fired && prog >= e.at) {
              e.fired = true
              e.run()
            }
          }
        },
      },
    })

    // mobile: act lines are their own stagger, since they no longer sit under their nodes
    if (isMobile && acts.length) {
      g.to(acts, {
        opacity: 1,
        y: 0,
        duration: DUR.m,
        ease: EASE.enter,
        stagger: STAGGER.base,
        scrollTrigger: { trigger: figure, start: 'top 80%', ...ENTER_TRIGGER },
      })
      g.from(acts, {
        y: TRAVEL.body,
        duration: DUR.m,
        ease: EASE.enter,
        stagger: STAGGER.base,
        scrollTrigger: { trigger: figure, start: 'top 80%', ...ENTER_TRIGGER },
      })
    }

    const cap = q<HTMLElement>('figcaption', figure)
    if (cap) {
      g.from(cap, {
        y: TRAVEL.meta,
        opacity: 0,
        duration: 0.52,
        ease: EASE.enter,
        scrollTrigger: { trigger: figure, start: 'top 30%', ...ENTER_TRIGGER },
      })
    }
  }

  // the crawl band — the page's ONLY left-edge crop reveal. The pipeline above travels
  // left to right, and this 21:9 band opening the same way reads as that movement
  // continuing into the photograph.
  const crawl = qa<HTMLElement>('.media-frame', root).filter(visible).pop() ?? null
  plateReveal(ctx, crawl, isMobile ? DUR.l : DUR.xl, 'top 82%', 'inset(0 100% 0 0)')
  parallax(ctx, crawl)

  const closer = grids[grids.length - 1]
  if (closer && closer !== grids[0]) {
    const tl = g.timeline({ scrollTrigger: { trigger: closer, start: 'top 74%', ...ENTER_TRIGGER } })
    rise(tl, q<HTMLElement>('p.glow', closer), TRAVEL.body, DUR.l, 0)
    // the slowest stagger in zone 0 — the conclusion of the page's longest argument
    maskLines(ctx, tl, q<HTMLElement>('p.wipe', closer), splits, TRAVEL.line, DUR.xl, isMobile ? 0.11 : STAGGER.slow, 0.26)
  }
}

/* ========================================================================== */
/* §06 MARKETS + §08 VIDEO BAND — zone 3 (task 03: white chunk)               */
/* ========================================================================== */

/**
 * The convergence figure is the deliberate inverse of §04: three paths draw SIMULTANEOUSLY
 * (stagger 0) and land on the same coordinate at the same instant. §04 is a process; this
 * is a collapse. Staggering them would turn a convergence into a queue.
 */
export function markets(ctx: Ctx, splits: Splits) {
  const { gsap: g, isMobile } = ctx
  const root = q<HTMLElement>('#markets')
  if (!root) return
  const Z: Zone = 3
  const z = ZONE[Z]

  // 84% — bridge A's overlap rule: §06 begins while the gradient is still on screen
  const head = q<HTMLElement>('.pt-sec', root)
  if (head) {
    const tl = g.timeline({ scrollTrigger: { trigger: root, start: 'top 84%', ...ENTER_TRIGGER } })
    sectionHeader(ctx, tl, head, Z, splits)
    rise(tl, q<HTMLElement>('p.glow', head), TRAVEL.lead, z.lead, 0.42)
  }

  videoBand(ctx, root, splits)

  const grids = qa<HTMLElement>('.grid-12', root)
  // first prose grid
  if (grids[0]) {
    const tl = g.timeline({ scrollTrigger: { trigger: grids[0], start: 'top 77%', ...ENTER_TRIGGER } })
    rise(tl, q<HTMLElement>('p.glow', grids[0]), TRAVEL.body, z.body, 0)
    pullQuote(ctx, tl, q<HTMLElement>('p.wipe', grids[0]), Z, splits, 0.13)
  }
  // second prose grid — four paragraphs, staggered
  if (grids[1]) {
    const ps = qa<HTMLElement>('p.glow', grids[1])
    g.from(ps, {
      y: TRAVEL.body,
      opacity: 0,
      duration: z.body,
      ease: EASE.enter,
      stagger: isMobile ? STAGGER.base : STAGGER.wide,
      scrollTrigger: { trigger: grids[1], start: 'top 75%', ...ENTER_TRIGGER },
    })

    // The sheet's own emphasis (sections.ts:66-70), resolving half a second AFTER its
    // sentence has settled — so it arrives as emphasis rather than as a colour that was
    // always there. The page's only per-word treatment, and it is one existing span, not
    // a split: the brief forbids word-by-word animation and this is not that.
    const em = q<HTMLElement>('em', grids[1])
    const host = q<HTMLElement>('p.glow', grids[1])
    if (em && host) {
      g.fromTo(
        em,
        { color: getComputedStyle(host).color },
        {
          color: getComputedStyle(em).color,
          duration: 0.4,
          delay: 0.5,
          ease: EASE.standard,
          scrollTrigger: { trigger: grids[1], start: 'top 68%', ...ENTER_TRIGGER },
        },
      )
    }
  }

  // the convergence
  const figure = q<HTMLElement>('figure', root)
  const svg = figure ? q<SVGSVGElement & HTMLElement>('svg', figure) : null
  if (figure && svg) {
    // BUG-002 C3 — the three fabricated market rows this used to stagger in are gone,
    // and so is the "ONE INTENT" label. The beat structure is unchanged, because it was
    // never carried by the words: three questions are asked, they converge together,
    // and only THEN does the answer resolve. The staggered rows are now the three open
    // markers at each phrasing's starting edge; the label's beat belongs to the filled
    // mark that lands inside the block.
    const paths = qa(':scope > g > [data-draw]', svg) as unknown as SVGGeometryElement[]
    const starts = qa<HTMLElement>(':scope > g:nth-of-type(2) > rect', svg)
    const rects = qa<HTMLElement>(':scope > rect', svg)
    const box = rects[0]
    const intentMark = rects[1]
    const outRule = q<HTMLElement>(':scope > path', svg)
    const scale = isMobile ? 1.6 / 2.2 : 1

    const tl = g.timeline({
      scrollTrigger: { trigger: figure, start: 'top 70%', once: true, fastScrollEnd: 1200 },
    })
    // the three questions being asked, 130ms apart
    starts.forEach((el, i) => {
      tl.from(el, { x: -24, opacity: 0, duration: DUR.m, ease: EASE.enter }, i * (isMobile ? STAGGER.base : STAGGER.wide))
    })
    // stagger 0 — they arrive together. This is the point.
    drawPaths(ctx, paths, isMobile ? DUR.l : DUR.xl, 0.44 * scale, 0, tl)
    // a visible pause, then the box: the RESULT of the convergence, not part of it
    if (box) {
      tl.from(box, { scale: 0.7, opacity: 0, transformBox: 'fill-box', transformOrigin: 'center', duration: 0.52, ease: EASE.enter }, 1.28 * scale)
    }
    if (intentMark) tl.from(intentMark, { scale: 0, opacity: 0, transformBox: 'fill-box', transformOrigin: 'center', duration: 0.44, ease: EASE.enter }, 1.4 * scale)
    if (outRule) tl.from(outRule, { scaleX: 0, opacity: 0, transformOrigin: 'left center', duration: 0.52, ease: EASE.enter }, 1.56 * scale)
    const cap = q<HTMLElement>('figcaption', figure)
    if (cap) tl.from(cap, { y: TRAVEL.meta, opacity: 0, duration: 0.52, ease: EASE.enter }, 1.7 * scale)
  }

  const last = grids[grids.length - 1]
  if (last && last !== grids[0] && last !== grids[1]) {
    const tl = g.timeline({ scrollTrigger: { trigger: last, start: 'top 73%', ...ENTER_TRIGGER } })
    rise(tl, q<HTMLElement>('p.glow', last), TRAVEL.body, z.body, 0)
    maskLines(ctx, tl, q<HTMLElement>('p.wipe', last), splits, z.travel, ZONE[0].dur, isMobile ? STAGGER.base : STAGGER.wide, 0.22)
  }
}

/**
 * §08 — the band is already moving, so its overlay copy arrives quietly and the band's job
 * is to be the calm between §06's convergence and §07's five stages.
 * Playback, the IntersectionObserver and the reduced-motion stop are already correct in
 * VideoBand.tsx and are not touched here.
 */
function videoBand(ctx: Ctx, root: HTMLElement, splits: Splits) {
  const { gsap: g, isMobile } = ctx
  const video = q<HTMLElement>('video', root)
  const band = video?.parentElement as HTMLElement | null
  if (!band) return
  const Z: Zone = 1
  const z = ZONE[Z]

  const copy = q<HTMLElement>('.container', band)
  if (copy) {
    const tl = g.timeline({
      scrollTrigger: { trigger: band, start: isMobile ? 'top 76%' : 'top 68%', ...ENTER_TRIGGER },
    })
    // BUG-002 A1 — the band's first beat used to be a build note set in accent red. It
    // is now the accent rule that replaced it, and it wipes in from the left rather than
    // sliding, which is what a rule wants to do.
    const rule = q<HTMLElement>(':scope > span', copy)
    const [headline, body] = qa<HTMLElement>(':scope > p', copy)
    if (rule) tl.from(rule, { scaleX: 0, transformOrigin: 'left center', duration: 0.52, ease: EASE.enter }, 0)
    maskLines(ctx, tl, headline ?? null, splits, z.travel, z.dur, isMobile ? STAGGER.base : STAGGER.wide, 0.16)
    rise(tl, body ?? null, TRAVEL.body, z.body, 0.42)
  }

  // the chrome arrives as a SET, after the copy — it should read as a player switching on
  const chrome = q<HTMLElement>(':scope > div:nth-of-type(3)', band)
  const bar = q<HTMLElement>(':scope > div:last-child', band)
  const tl2 = g.timeline({
    scrollTrigger: { trigger: band, start: isMobile ? 'top 66%' : 'top 58%', ...ENTER_TRIGGER },
  })
  const gap = isMobile ? 0.07 : 0.1
  if (chrome) {
    const frame = q<HTMLElement>('svg', chrome)
    const label = q<HTMLElement>('span', chrome)
    if (frame) tl2.from(frame, { scale: 0.8, opacity: 0, transformOrigin: 'center', duration: 0.44, ease: EASE.enter }, 0)
    if (label) tl2.from(label, { x: -10, opacity: 0, duration: 0.44, ease: EASE.enter }, gap * 1.6)
  }
  if (bar) {
    tl2.from(bar, { scaleX: 0, transformOrigin: 'left center', duration: 0.72, ease: EASE.enter }, gap * 0.6)
    const fill = q<HTMLElement>('span', bar)
    // Option A: draw once inside the authored 38% and stop. Binding this to real playback
    // (Option B in 08-video-band.md) is a behaviour change and needs sign-off.
    if (fill) tl2.from(fill, { scaleX: 0, transformOrigin: 'left center', duration: 0.62, ease: EASE.enter }, gap * 2.2)
  }

  // Scaling a decoding video is the most expensive tween in the system — desktop only.
  //
  // Scale the COVER BOX, not the <video>: the box also holds the watermark patch, and
  // scaling only the video would slide the footage out from under it. The box already
  // carries a centring translate, so the scale has to be composed with it rather than
  // replacing it.
  const box = q<HTMLElement>('[data-video-box]', band) ?? video
  if (!isMobile && (navigator.hardwareConcurrency ?? 8) > 4) {
    g.fromTo(
      box,
      { scale: 1 },
      {
        scale: 1.06,
        transformOrigin: 'center center',
        ease: EASE.scrub,
        scrollTrigger: { trigger: band, start: 'top bottom', end: 'bottom top', scrub: 0.7 },
      },
    )
  }
}

/* ========================================================================== */
/* §07 METHOD — zone 3 (task 03: white chunk). The signature scroll moment.   */
/* ========================================================================== */

/**
 * The rail fills with the reader's own scroll, tying the sticky column and the moving list
 * into one system. The column is CSS `position: sticky` and must NOT be converted to
 * ScrollTrigger `pin` — Method.tsx:17 forbids it, and pinning would take the scrollbar
 * hostage for 3000px.
 */
export function method(ctx: Ctx, splits: Splits) {
  const { gsap: g, ScrollTrigger, isMobile } = ctx
  const root = q<HTMLElement>('#method')
  if (!root) return
  const Z: Zone = 3
  const z = ZONE[Z]

  g.from(q('.h-px', root)!, {
    scaleX: 0,
    transformOrigin: 'left center',
    duration: 0.86,
    ease: EASE.enter,
    scrollTrigger: { trigger: root, start: 'top 90%', ...ENTER_TRIGGER },
  })

  // the sticky column — 75%, the latest header trigger in this white chunk, so it is near its
  // resting position before it animates rather than entering and immediately sticking
  const sticky = q<HTMLElement>('.lg\\:sticky', root) ?? q<HTMLElement>('.grid-12 > div:first-child', root)
  if (sticky) {
    const tl = g.timeline({ scrollTrigger: { trigger: root, start: 'top 75%', ...ENTER_TRIGGER } })
    sectionHeader(ctx, tl, sticky, Z, splits)
    const plate = q<HTMLElement>('.media-frame', sticky)
    if (plate) {
      const img = q<HTMLElement>('img', plate)
      tl.fromTo(plate, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0 0)', duration: z.dur, ease: EASE.mask }, 0.56)
      if (img) tl.from(img, { scale: 1.12, duration: z.dur, ease: EASE.settle }, 0.56)
    }
    // BUG-002 B6 — this used to rise the figure label under the plate. That label is
    // gone; the accent rule that replaced it wipes in on the same beat. Note the
    // selector change: `p.text-label:last-of-type` would now match the section NUMERAL,
    // which sectionHeader() already drives, and two tweens on one element fight.
    const plateRule = q<HTMLElement>('[data-plate-rule]', sticky)
    if (plateRule) {
      tl.from(plateRule, { scaleX: 0, transformOrigin: 'left center', duration: 0.52, ease: EASE.enter }, 0.82)
    }
    parallax(ctx, plate)
  }

  // the intro paragraph (contains PendingContent — never split, never re-parented)
  const intro = q<HTMLElement>('.lg\\:col-start-6 > p.glow, .grid-12 > div:last-child > p.glow', root)
  if (intro) {
    g.from(intro, {
      y: TRAVEL.lead,
      opacity: 0,
      duration: z.lead,
      ease: EASE.enter,
      scrollTrigger: { trigger: intro, start: 'top 80%', ...ENTER_TRIGGER },
    })
  }

  // THE RAIL — a progress indicator for the argument. scrub 0.6: heavier damping than
  // §04's 0.5, because this rail spans ~3000px and a tighter scrub reads as jitter.
  const rail = q<HTMLElement>('.draw-y', root)
  const track = rail?.parentElement as HTMLElement | null
  /**
   * `top center` -> `bottom center` is a strictly proportional mapping: progress is 0 when
   * the stage list's top reaches the middle of the screen and 1 when its bottom does, so
   * every pixel of scroll moves the rail and the route by the same amount.
   *
   * The previous `bottom 88%` ended the range while stage 5 was still being read, so the
   * last ~40% of the line had almost no scroll left to spread across and appeared to snap
   * shut after stage 3.
   *
   * `invalidateOnRefresh` re-measures on every refresh. This track is ~3000px of text and
   * images; if its height is still settling when the trigger is first measured, a scrub
   * mapped against the stale height runs out early — the same visible fault by a different
   * route.
   */
  const railRange = {
    start: isMobile ? 'top 72%' : 'top center',
    end: isMobile ? 'bottom 72%' : 'bottom center',
    invalidateOnRefresh: true,
  }

  /**
   * ONE PROGRESS VALUE drives both the rail beside the stages and the route over the plate.
   *
   * Two things were wrong before.
   *
   * 1. PRECISION. The route path carried `pathLength="1"`, which normalises its length to a
   *    single user unit — so `stroke-dashoffset` animated across a range of 1, and the few
   *    decimal places that survive serialisation left it stepping in visible chunks rather
   *    than drawing. That is why it appeared to "suddenly fill". Everything else in this
   *    codebase uses the real `getTotalLength()` (hundreds of units) for exactly this
   *    reason; the shortcut was the bug. `pathLength` is now gone from the markup.
   *
   * 2. MAPPING. A linear scrub across the whole column does not put the line where the
   *    reader is — stage 3 could be at 45% or 70% depending on how tall the stages happen
   *    to be. Progress is now derived from the stages THEMSELVES: crossing stage 1 fills a
   *    fifth, stage 2 two fifths, and the route is complete at the end of stage 5.
   *
   * Both are set from the same number, so the rail and the drawing can never disagree.
   */
  const stages = qa<HTMLElement>('ol > li', root)
  const routeLine = q<HTMLElement>('[data-route-line]', root) as unknown as SVGGeometryElement | null

  if (track && stages.length) {
    let len = 0
    let bounds: { top: number; h: number }[] = []

    const measure = () => {
      if (routeLine && typeof routeLine.getTotalLength === 'function') {
        len = routeLine.getTotalLength()
        g.set(routeLine, { strokeDasharray: len, strokeDashoffset: len })
      }
      const docY = window.scrollY
      bounds = stages.map((li) => {
        const r = li.getBoundingClientRect()
        return { top: r.top + docY, h: r.height }
      })
    }

    /** marker position -> 0..1, stepped through the five stages */
    const stageProgress = (marker: number) => {
      const n = bounds.length
      let p = 0
      for (let i = 0; i < n; i++) {
        const b = bounds[i]
        if (!b) break
        if (marker >= b.top + b.h) p = (i + 1) / n
        else if (marker > b.top) {
          p = (i + (marker - b.top) / b.h) / n
          break
        } else break
      }
      return Math.min(1, Math.max(0, p))
    }

    ScrollTrigger.create({
      trigger: track,
      ...railRange,
      scrub: 0.6,
      onRefresh: measure,
      onUpdate: (self) => {
        // derive the scroll position from the SCRUBBED progress, so the damping is kept
        // while the mapping to stages stays exact
        const scroll = self.start + self.progress * (self.end - self.start)
        const p = stageProgress(scroll + window.innerHeight * 0.5)
        if (rail) g.set(rail, { scaleY: p, transformOrigin: 'center top' })
        if (routeLine && len) g.set(routeLine, { strokeDashoffset: len * (1 - p) })
      },
      // a 3px element transforming on every scroll frame across ~3000px is the one place
      // a persistent hint is correct
      onEnter: () => rail && g.set(rail, { willChange: 'transform' }),
      onLeave: () => rail && g.set(rail, { willChange: 'auto' }),
      onLeaveBack: () => rail && g.set(rail, { willChange: 'auto' }),
    })

    measure()
    if (rail) g.set(rail, { scaleY: 0, transformOrigin: 'center top' })
  }

  // five stages, each independently triggered. The 78% -> 70% ramp is the section's
  // rhythm: it accelerates as you descend it, which stops five reveals reading as a loop.
  stages.forEach((li, i) => {
    const start = `top ${(isMobile ? 76 : 78) - i * (isMobile ? 1 : 2)}%`
    const tl = g.timeline({ scrollTrigger: { trigger: li, start, ...ENTER_TRIGGER } })
    const num = q<HTMLElement>('p.text-label', li)
    if (num) tl.from(num, { x: -14, opacity: 0, duration: DUR.s, ease: EASE.enter }, 0)
    maskLines(ctx, tl, q<HTMLElement>('h3', li), splits, z.travel, z.dur, STAGGER.base, 0.09)
    rise(tl, qa<HTMLElement>('p.glow', li), TRAVEL.body, z.body, 0.26, isMobile ? STAGGER.base : STAGGER.wide)
    // the marks get the SLOWEST stagger in the section — short declaratives that should
    // land like separate blows. Do not reduce this, on any breakpoint.
    rise(tl, qa<HTMLElement>('ul > li', li), TRAVEL.meta, 0.52, 0.42, STAGGER.slow)
    // follows DOM order, so stage 5's rule-before-close and stage 3's rule-after-close
    // are both correct without hardcoding either
    pullQuote(ctx, tl, q<HTMLElement>('p.wipe', li), Z, splits, 0.52)
  })

  // the mid-page CTA — the primary action had vanished for 4,000px before this
  const cta = q<HTMLElement>('.border-t', root)
  if (cta) {
    const tl = g.timeline({ scrollTrigger: { trigger: cta, start: 'top 84%', ...ENTER_TRIGGER } })
    tl.from(cta, { scaleX: 0, transformOrigin: 'left center', duration: 0.72, ease: EASE.enter }, 0)
    rise(tl, q<HTMLElement>('a', cta), TRAVEL.body, DUR.m, 0.2)
  }
}

/* ========================================================================== */
/* §09 BUSINESS — zone 0 (task 03: white chunk flips back to black here).     */
/* ========================================================================== */

/** The outline is drawn and HELD. It is never filled — a fill would promise something the
 *  copy does not (Business.tsx:17). */
export function business(ctx: Ctx, splits: Splits) {
  const { gsap: g, isMobile } = ctx
  const root = q<HTMLElement>('#business')
  if (!root) return
  const Z: Zone = 0
  const z = ZONE[Z]

  // 86% — the earliest header trigger on the page. This bridge is a full black<->white
  // flip and needs the most warning.
  const header = q<HTMLElement>('.grid-12 > div:first-child', root)
  if (header) {
    const tl = g.timeline({ scrollTrigger: { trigger: root, start: 'top 86%', ...ENTER_TRIGGER } })
    sectionHeader(ctx, tl, header, Z, splits)
    rise(tl, q<HTMLElement>('p.glowl', header), TRAVEL.lead, z.lead, 0.34)
  }
  const plate = q<HTMLElement>('.media-frame', root)
  plateReveal(ctx, plate, z.dur, 'top 84%')
  parallax(ctx, plate)

  qa<HTMLElement>('.border-b', root).forEach((panel, i) => {
    const start = `top ${(isMobile ? 78 : 80) - i * 2}%`
    const tl = g.timeline({ scrollTrigger: { trigger: panel, start, ...ENTER_TRIGGER } })
    const lead = q<HTMLElement>('p.text-label', panel)
    if (lead) tl.from(lead, { x: -12, opacity: 0, duration: DUR.s, ease: EASE.enter }, 0)
    // the question contains PendingContent, so splitLines correctly declines it and it
    // masks as one block. Do not work around that.
    maskLines(ctx, tl, q<HTMLElement>('p.wipe', panel), splits, z.travel, z.dur, STAGGER.base, 0.09)
    slot(ctx, tl, q<HTMLElement>('.slot', panel), 0.3)
    rise(tl, q<HTMLElement>('p.glowl', panel), isMobile ? TRAVEL.meta : TRAVEL.body, z.body, 0.56)
  })

  const close = qa<HTMLElement>('p.wipe', root).pop()
  if (close && !close.closest('.border-b')) {
    const tl = g.timeline({ scrollTrigger: { trigger: close, start: 'top 82%', ...ENTER_TRIGGER } })
    maskLines(ctx, tl, close, splits, z.travel, DUR.l, STAGGER.base, 0)
  }
}

/* ========================================================================== */
/* §10 RANKING — zone 0 (task 03: black chunk). Same speed, not same duration. */
/* ========================================================================== */

/**
 * The two bars draw at ONE RATE (~350 viewBox units/sec). The short bar finishes in 0.125s
 * while the long one keeps travelling for another 0.775s, so the disparity is felt as time.
 * Equal durations would make this a chart; equal speeds make it an argument.
 */
export function ranking(ctx: Ctx, splits: Splits) {
  const { gsap: g, isMobile } = ctx
  const root = q<HTMLElement>('#ranking')
  if (!root) return
  const Z: Zone = 0
  const z = ZONE[Z]

  g.from(q('.h-px', root)!, {
    scaleX: 0,
    transformOrigin: 'left center',
    duration: 0.72,
    ease: EASE.enter,
    scrollTrigger: { trigger: root, start: 'top 88%', ...ENTER_TRIGGER },
  })

  const col = q<HTMLElement>('.grid-12 > div:first-child', root)
  if (col) {
    const tl = g.timeline({ scrollTrigger: { trigger: root, start: 'top 74%', ...ENTER_TRIGGER } })
    sectionHeader(ctx, tl, col, Z, splits)
    // three consecutive paragraphs at a FLAT 90ms cadence — concession, turn, claim. An
    // uneven stagger would editorialise which beat matters.
    rise(tl, qa<HTMLElement>('p.glowl', col), TRAVEL.body, z.body, 0.48, STAGGER.base)
    pullQuote(ctx, tl, q<HTMLElement>('p.wipe', col), Z, splits, 0.8)
  }

  const figure = q<HTMLElement>('figure', root)
  const svg = figure ? q<SVGSVGElement & HTMLElement>('svg', figure) : null
  if (figure && svg) {
    const rules = qa(':scope > g > path', svg) as unknown as SVGGeometryElement[]
    const bars = qa(':scope > [data-draw]', svg) as unknown as SVGGeometryElement[]
    // BUG-002 C4 — the four bar labels are gone. Their beats belong to the two reach
    // ticks that replaced them: `reach[0]` marks where the long bar arrives, `reach[1]`
    // sits at the same x on the short bar's track and marks where it does not.
    const reach = qa<HTMLElement>(':scope > path:not([data-draw])', svg)
    const RATE = 350 // viewBox units per second — the section's one real constant

    const tl = g.timeline({
      scrollTrigger: { trigger: figure, start: 'top 68%', once: true, fastScrollEnd: 1600 },
    })
    if (rules.length) {
      tl.from(rules as unknown as HTMLElement[], {
        scaleX: 0,
        transformBox: 'fill-box',
        transformOrigin: 'left center',
        duration: z.dur,
        ease: EASE.enter,
        stagger: STAGGER.base,
      }, 0)
    }
    const durations: number[] = []
    bars.forEach((bar) => {
      const len = typeof bar.getTotalLength === 'function' ? bar.getTotalLength() : 100
      const d = Math.max(0.1, len / RATE)
      durations.push(d)
      // `.dr` sets stroke-dasharray: 1400, which is longer than either bar and collapses
      // the short one's `3 9` pattern to solid. scaleX preserves the authored pattern
      // exactly, which is why it is used here rather than stroke-dashoffset.
      tl.from(
        bar as unknown as HTMLElement,
        { scaleX: 0, transformBox: 'fill-box', transformOrigin: 'left center', duration: d, ease: EASE.scrub },
        0.4,
      )
    })

    // The long bar's tick lands as that bar arrives. The short bar's tick then appears at
    // the SAME x on the empty track below it, ~120ms later, so it reads as the distance
    // the second measurement never covers — which is the whole comparison.
    const longEnd = 0.4 + (durations[0] ?? 0.9) + 0.0
    if (reach[0]) tl.from(reach[0], { scaleY: 0, transformBox: 'fill-box', transformOrigin: 'center', opacity: 0, duration: 0.4, ease: EASE.enter }, longEnd)
    if (reach[1]) tl.from(reach[1], { opacity: 0, duration: 0.44, ease: EASE.enter }, longEnd + 0.12)
    const cap = q<HTMLElement>('figcaption', figure)
    if (cap) tl.from(cap, { y: TRAVEL.meta, opacity: 0, duration: 0.44, ease: EASE.enter }, longEnd + 0.12)
  }

  // the before/after pair. The accent-bordered one is the destination, so it is later and
  // slower — 220ms of separation makes it read as the consequence, not the twin.
  const plates = qa<HTMLElement>('.media-frame', root).filter((p) => !p.closest('figure'))
  const wide = window.matchMedia('(min-width: 640px)').matches
  plates.forEach((p, i) => {
    plateReveal(ctx, p, i === 0 ? z.dur : DUR.l, `top ${76 - i * 0}%`)
    // offset drift: two adjacent plates moving in lockstep look like one broken image
    parallax(ctx, p, wide && !isMobile ? (i === 0 ? 28 : 20) : 14)
  })
}

/* ========================================================================== */
/* §11 NOW — zone 0 (task 03: black chunk). The window opens. It never closes. */
/* ========================================================================== */

/**
 * The page's only centre-out reveal — a window opening, in the axis a window opens.
 *
 * Now.tsx:19 forbids invented urgency, and the motion layer is bound by that exactly as the
 * copy layer is: the window is NEVER animated closing or narrowing. That would assert a
 * rate of closure no copy supports. Opening it restates the caption; closing it invents.
 */
export function now(ctx: Ctx, splits: Splits) {
  const { gsap: g, isMobile } = ctx
  const root = q<HTMLElement>('#now')
  if (!root) return
  const Z: Zone = 0
  const z = ZONE[Z]

  g.from(q('.h-px', root)!, {
    scaleX: 0,
    transformOrigin: 'left center',
    duration: 0.72,
    ease: EASE.enter,
    scrollTrigger: { trigger: root, start: 'top 88%', ...ENTER_TRIGGER },
  })

  const grid = q<HTMLElement>('.grid-12', root)
  if (grid) {
    const tl = g.timeline({ scrollTrigger: { trigger: root, start: 'top 79%', ...ENTER_TRIGGER } })
    const header = q<HTMLElement>(':scope > div:first-child', grid)
    if (header) {
      sectionHeader(ctx, tl, header, Z, splits)
      rise(tl, q<HTMLElement>('p.glowl', header), TRAVEL.lead, z.lead, 0.46)
    }
    // p2a/p2b are ONE sentence-pair split by splitAfterSentence, not by an author — 130ms
    // apart reads as one continued thought with its own second arrival
    const pair = qa<HTMLElement>(':scope > div:last-child p.glowl', grid)
    rise(tl, pair, TRAVEL.body, z.body, 0.56, STAGGER.wide)
  }

  const figure = q<HTMLElement>('figure', root)
  const window_ = figure ? qa<HTMLElement>('.media-frame', figure).find(visible) ?? null : null
  const tl = plateReveal(ctx, window_, isMobile ? 0.86 : DUR.xl, 'top 72%', 'inset(0 50% 0 50%)')
  parallax(ctx, window_)
  const cap = figure ? q<HTMLElement>('figcaption', figure) : null
  if (cap && tl) tl.from(cap, { y: TRAVEL.meta, opacity: 0, duration: 0.52, ease: EASE.enter }, 0.72)

  const closer = q<HTMLElement>('.mt-14.flex.flex-col', root)
  if (closer) {
    const t = g.timeline({ scrollTrigger: { trigger: closer, start: 'top 76%', ...ENTER_TRIGGER } })
    rise(t, q<HTMLElement>('p.glowl', closer), TRAVEL.body, z.body, 0)
    // the closing line of §11 deliberately holds a beat longer than z.dur (DUR.l, not
    // ZONE[Z].dur) — a slight deceleration heading into the black<->white flip that follows
    maskLines(ctx, t, q<HTMLElement>('p.wipe', closer), splits, z.travel, DUR.l, STAGGER.wide, 0.22)
  }
}

/* ========================================================================== */
/* §12 QUESTIONS — zone 3. The empty slot, and THE HOLD.                      */
/* ========================================================================== */

/**
 * The mirror of §09, and the page's strongest idea. Rows 1-3 draw a dashed outline and then
 * NOTHING ARRIVES — the hold between rows is achieved by trigger spacing, never by a filler
 * tween and never by a shimmer. An animated empty box is a loading spinner; a still empty
 * box is an unanswered question. Row 4 fills, 220ms later, with someone else.
 */
export function questions(ctx: Ctx, splits: Splits) {
  const { gsap: g, isMobile } = ctx
  const root = q<HTMLElement>('#questions')
  if (!root) return
  const Z: Zone = 3
  const z = ZONE[Z]

  const header = q<HTMLElement>(':scope > .container > div', root) ?? root
  const tl = g.timeline({ scrollTrigger: { trigger: root, start: 'top 82%', ...ENTER_TRIGGER } })
  sectionHeader(ctx, tl, header, Z, splits)
  const topRule = q<HTMLElement>('.border-t', root)
  if (topRule) tl.from(topRule, { scaleX: 0, transformOrigin: 'left center', duration: 0.62, ease: EASE.enter }, 0.3)

  const rows = qa<HTMLElement>('.border-b', root)
  rows.forEach((row, i) => {
    const last = i === rows.length - 1
    const start = `top ${(isMobile ? 76 : 78) - i * 2}%`
    const t = g.timeline({
      // 1000, not the standard 800: each row runs 920ms, and at 800 a brisk approach could
      // snap the row to its end state before the outline had visibly drawn — collapsing
      // the hold into an instant.
      scrollTrigger: { trigger: row, start, once: true, fastScrollEnd: 1000 },
    })
    maskLines(ctx, t, q<HTMLElement>('p.wipe', row), splits, z.travel, z.dur, STAGGER.tight, 0)
    // row 4's slot arrives 220ms later than the empties, and it is already full. The
    // reader has spent three rows learning that the box stays empty.
    slot(ctx, t, q<HTMLElement>('.slot', row), last ? 0.52 : 0.3)
  })
}

/* ========================================================================== */
/* §13 ENQUIRY — zone 3. Animate the argument; refuse to animate the form.    */
/* ========================================================================== */

/**
 * The left column closes the loop the hero opened. The right column sits perfectly still:
 * EnquiryForm.tsx:22 — "A moving form is a form people distrust." No GSAP tween may ever
 * target anything inside <form>.
 */
export function enquiry(ctx: Ctx, splits: Splits) {
  const { gsap: g, isMobile } = ctx
  const root = q<HTMLElement>('#enquiry')
  if (!root) return
  const Z: Zone = 3
  const z = ZONE[Z]

  g.from(q('.h-px', root)!, {
    scaleX: 0,
    transformOrigin: 'left center',
    duration: z.dur,
    ease: EASE.enter,
    scrollTrigger: { trigger: root, start: 'top 88%', ...ENTER_TRIGGER },
  })

  // THE FORM COLUMN FIRES FIRST — 5 points before the argument column. A visitor who has
  // already decided should never wait for a caption. immediateRender:false so a teardown
  // before the trigger fires can never leave the conversion form hidden.
  const formCol = q<HTMLElement>('.grid-12 > div:last-child', root)
  if (formCol) {
    g.from(formCol, {
      y: TRAVEL.body,
      opacity: 0,
      duration: z.dur,
      ease: EASE.enter,
      immediateRender: false,
      scrollTrigger: { trigger: root, start: isMobile ? 'top 88%' : 'top 82%', ...ENTER_TRIGGER },
    })
  }

  const col = q<HTMLElement>('.grid-12 > div:first-child', root)
  if (col) {
    const tl = g.timeline({
      scrollTrigger: { trigger: root, start: 'top 77%', once: true, fastScrollEnd: 1400 },
    })
    // ST_WIDE, not zone 3's ST_TIGHT: four escalating clauses ending in "Be the Answer",
    // the page's thesis stated for the last time. 60ms would throw it away.
    const numeral = q<HTMLElement>('p.text-label', col)
    if (numeral) rise(tl, numeral, TRAVEL.meta, DUR.s, 0.12)
    drawX(g, q('.rule', col), z.dur, 0.18, tl)
    maskLines(ctx, tl, q<HTMLElement>('h2', col), splits, z.travel, z.dur, STAGGER.wide, 0.3)
    rise(tl, qa<HTMLElement>('p.glowl', col), isMobile ? TRAVEL.meta : TRAVEL.body, z.dur, 0.56, STAGGER.base)

    // art-resolved is the hero's drawing completed. It runs at HERO pacing, not this
    // zone's — two images 18,000px apart can only be connected by behaving alike.
    const plate = q<HTMLElement>('.media-frame', col)
    if (plate) {
      const img = q<HTMLElement>('img', plate)
      tl.fromTo(plate, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0 0)', duration: DUR.l, ease: EASE.mask }, 0.78)
      if (img) tl.from(img, { scale: 1.1, duration: DUR.l, ease: EASE.settle }, 0.78)
      parallax(ctx, plate, isMobile ? 10 : 20)
    }
    // the only figcaption that states a callback — it waits, so the reader recognises the
    // drawing before being told what it is
    const cap = q<HTMLElement>('figcaption', col)
    if (cap) tl.from(cap, { y: TRAVEL.meta, opacity: 0, duration: 0.52, ease: EASE.enter }, 1.3)
  }
}

/* ========================================================================== */
/* §14 FOOTER — zone 0. The page closes where it opened.                      */
/* ========================================================================== */

/**
 * The footer is OUTSIDE <main> and outside the zone system: `data-zone` still reads "3"
 * when the reader reaches it, because there is no fourth bridge. So every number here is
 * written literally at zone-0 values. Returning to black at zone-3 speed would feel like
 * the page had stopped; returning at zone-0 speed makes it feel like it came back round.
 */
export function footer(ctx: Ctx) {
  const { gsap: g, isMobile } = ctx
  const root = q<HTMLElement>('footer')
  if (!root) return

  footerField(ctx, root)

  // ONE trigger for the whole footer. A footer is read as a single object; sub-dividing it
  // would make a utility block behave like a narrative one.
  const tl = g.timeline({
    scrollTrigger: { trigger: root, start: isMobile ? 'top 94%' : 'top 88%', once: true, fastScrollEnd: 1200 },
  })

  const logo = q<HTMLElement>('img', root)
  if (logo) tl.from(logo, { y: TRAVEL.body, opacity: 0, duration: DUR.l, ease: EASE.enter }, 0)

  // the contact link may not exist — Footer.tsx:21 renders nothing when CONTACT_EMAIL is
  // unset, rather than an invented address. Build from the DOM, never a fixed list.
  const mail = q<HTMLElement>('a[href^="mailto:"]', root)
  if (mail) tl.from(mail, { y: TRAVEL.meta, opacity: 0, duration: 0.62, ease: EASE.enter }, 0.16)

  // slow items, quick cascade — what a footer index should feel like. immediateRender:false
  // because a hidden nav is an accessibility failure, not a cosmetic one.
  const links = qa<HTMLElement>('nav a', root)
  if (links.length) {
    tl.from(
      links,
      {
        y: TRAVEL.meta,
        opacity: 0,
        duration: 0.52,
        ease: EASE.enter,
        stagger: isMobile ? 0.04 : STAGGER.tight,
        immediateRender: false,
      },
      0.24,
    )
  }

  const legal = qa<HTMLElement>('.lg\\:justify-self-end > p', root)
  if (legal.length) tl.from(legal, { y: TRAVEL.meta, opacity: 0, duration: 0.62, ease: EASE.enter, stagger: 0.1 }, 0.32)

  // the page's last gesture, and its longest scaleX — the same direction and origin as the
  // 56x3 rule that opened the hero ~20,000px above
  const closing = q<HTMLElement>('.border-t', root)
  if (closing) tl.from(closing, { scaleX: 0, transformOrigin: 'left center', duration: 0.86, ease: EASE.enter }, 0.56)

  const base = closing ? qa<HTMLElement>(':scope > span', closing) : []
  base.forEach((s, i) => {
    tl.from(s, { opacity: 0, x: i === 1 ? 10 : 0, duration: i === 1 ? 0.62 : 0.52, ease: EASE.enter }, isMobile ? 0.78 : 0.78 + i * 0.08)
  })
}

/**
 * The footer's background field.
 *
 * Task 04 (BUG-107) replaced the field's markup — previously 44 procedurally-generated
 * lines plus 5 curves plus a box — with one plain radial-glow + brand-mark div
 * (FooterField.tsx). This used to keep querying for the old `[data-field-rows]` /
 * `[data-field-curves]` / `[data-field-accent]` / `[data-field-mark]` / `[data-field-box]`
 * elements on the theory that GSAP "tolerates" an empty/missing target — it doesn't
 * silently: every `.to()`/`.set()` call against a target that resolves to nothing logs a
 * "GSAP target not found" console warning, once per call, forever. Removed outright:
 * there is nothing left to draw on, so there is nothing left to query for.
 *
 * It is deliberately NOT a loop. `14-footer.md` rules out continuous motion in the footer,
 * and a marquee under a nav is decoration that costs credibility. The drift here is
 * scroll-linked, so it is alive while the reader moves and perfectly still when they stop.
 */
function footerField({ gsap: g, isMobile }: Ctx, root: HTMLElement) {
  const field = q<HTMLElement>('[data-footer-field]', root)
  if (!field) return

  g.to(field, {
    opacity: 1,
    duration: 0.4,
    ease: EASE.enter,
    scrollTrigger: { trigger: root, start: isMobile ? 'top 96%' : 'top 92%', once: true, fastScrollEnd: 1600 },
  })

  // scroll-linked drift — reader-driven, never a loop. Halved on mobile.
  g.fromTo(
    field,
    { yPercent: isMobile ? -1.5 : -3 },
    {
      yPercent: isMobile ? 1.5 : 3,
      ease: EASE.scrub,
      scrollTrigger: { trigger: root, start: 'top bottom', end: 'bottom bottom', scrub: 0.8 },
    },
  )
}

/* ========================================================================== */
/* §05 ZONE BRIDGES — the page's punctuation.                                 */
/* ========================================================================== */

/** Zone 0/1 are the dark family, 2/3 the light family — used only to size a bridge's ramp. */
const DARK_ZONES = new Set([0, 1])

/**
 * The bridges carry no content and never will. What they carry is the TIMING SWITCH:
 * crossing one writes `data-zone` on <html>, and the CSS custom properties scoped to it
 * change the duration, travel and stagger every later section resolves. That is what makes
 * the page's motion pacing always match the zone actually on screen, and the difference
 * between one designed journey and fourteen well-animated slides.
 *
 * Task 03 — the page's chunks now alternate black/white instead of only lightening, so a
 * bridge's target zone can no longer be inferred from its position (it used to just be
 * `i + 1`). Each `ZoneBridge` stamps its own `data-from-zone`/`data-to-zone` (see
 * components/common/ZoneBridge.tsx); this reads those directly instead of guessing.
 */
export function zoneBridges({ gsap: g, ScrollTrigger, isMobile }: Ctx) {
  const bridges = qa<HTMLElement>('main div[class*="h-bridge"]')

  bridges.forEach((bridge) => {
    const fromZone = Number(bridge.dataset.fromZone)
    const toZone = Number(bridge.dataset.toZone)
    // A "big flip" crosses the dark/light family line — every bridge does under the
    // alternating chunk plan, but this stays a check (not a constant) so a future bridge
    // that ever sits between two same-family zones still gets the gentler ramp.
    const bigFlip = DARK_ZONES.has(fromZone) !== DARK_ZONES.has(toZone)
    const ext = q<HTMLElement>('[data-bridge-ext]', bridge)

    // stretches the perceived ramp from 120px to ~280px without moving any layout.
    // A big flip (dark <-> light) gets a tighter scrub and an earlier end: a big tonal
    // ramp that lags reads as a rendering fault, not a transition.
    if (ext) {
      if (isMobile) g.set(ext, { top: -48, bottom: -48 })
      g.fromTo(
        ext,
        { opacity: 0 },
        {
          opacity: 1,
          ease: EASE.scrub,
          scrollTrigger: {
            trigger: bridge,
            start: 'top bottom',
            end: bigFlip ? 'bottom 20%' : 'bottom top',
            scrub: bigFlip ? 0.3 : 0.4,
          },
        },
      )
    }

    // onEnter + onLeaveBack, never `once`: it must be correct in BOTH directions at any
    // speed, including a single frame that jumps all three bridges.
    ScrollTrigger.create({
      trigger: bridge,
      start: `top ${bigFlip ? 50 : 55}%`,
      onEnter: () => document.documentElement.setAttribute('data-zone', String(toZone)),
      onLeaveBack: () => document.documentElement.setAttribute('data-zone', String(fromZone)),
    })
  })
}

/**
 * The section-exit drifts that make each bridge a handoff rather than a cut. Owned by the
 * OUTGOING section, per 05-zone-bridge.md §6I. Disabled on mobile: they fight iOS momentum
 * scrolling and cost more than they give.
 */
export function bridgeExits({ gsap: g, isMobile }: Ctx) {
  if (isMobile) return
  const exits: [string, string, number, number][] = [
    // [section, selector for its last element, y, end opacity]
    ['#understood', 'p.wipe', -24, 0.55],
    ['#method', '.border-t', -32, 0.4],
    ['#now', 'p.wipe', -20, 0.6],
  ]
  exits.forEach(([sectionSel, elSel, y, endOpacity]) => {
    const section = q<HTMLElement>(sectionSel)
    if (!section) return
    const el = qa<HTMLElement>(elSel, section).pop()
    if (!el) return
    g.to(el, {
      y,
      opacity: endOpacity,
      ease: EASE.scrub,
      scrollTrigger: {
        trigger: section,
        start: `bottom ${sectionSel === '#method' ? 78 : sectionSel === '#now' ? 72 : 70}%`,
        end: `bottom ${sectionSel === '#method' ? 24 : sectionSel === '#now' ? 22 : 20}%`,
        scrub: 0.7,
      },
    })
  })
}
