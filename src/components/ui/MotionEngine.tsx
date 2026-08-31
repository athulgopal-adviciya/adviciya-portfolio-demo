'use client'

import { useEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import * as S from '@/lib/motion/sections'
import type { SplitResult } from '@/lib/motion/splitLines'

gsap.registerPlugin(ScrollTrigger)

/**
 * MOTION LAYER 2 — the engine, and the ONLY module that imports GSAP.
 *
 * It is reached exclusively through `next/dynamic` from MotionRoot, and that indirection
 * is load-bearing, not stylistic. GSAP was originally imported with a plain `await
 * import('gsap')` inside MotionRoot's effect; the bundler still emitted it as a 36KB
 * <script async> in the initial set, so every visitor paid for it before the hero had
 * painted. Draw.tsx:12 records the same finding. A dynamic COMPONENT boundary is what
 * actually moves it out.
 *
 * If you ever collapse this file back into MotionRoot, re-run:
 *   npm run build && grep -c ScrollTrigger <every chunk in .next/server/app/index.html>
 * and confirm the answer is zero.
 */
export default function MotionEngine() {
  useEffect(() => {
    let cancelled = false
    let cleanup: (() => void) | undefined

    const start = async () => {
      // Line boxes must be measured against the REAL font. Archivo and Manrope both load
      // with `display: swap`, so splitting before the swap measures the fallback's breaks
      // and they jump the moment the webfont lands.
      await document.fonts?.ready
      if (cancelled) return

      // KILL ANYTHING LEFT OVER BEFORE CREATING ANYTHING NEW.
      //
      // `ScrollTrigger`'s own trigger registry (`ScrollTrigger.getAll()`) is a page-level
      // singleton owned by the gsap/ScrollTrigger module itself — it is NOT React state, so
      // it survives a component remount that React considers clean. A React 18 StrictMode
      // double-invoke (mount -> cleanup -> mount, both synchronous) is fine: `ctx.revert()`
      // in this file's own cleanup kills every trigger THIS effect created before the second
      // mount runs. What is NOT fine is a route change, a fresh navigation, or (in dev) a
      // module replace that reconstructs this component without that cleanup having fully
      // settled first — any leftover trigger from a run that never got torn down sits in
      // this same global registry, and the next `ScrollTrigger.create()`/`.refresh()` call
      // has to sort/compare against it. A malformed leftover entry there is the confirmed
      // cause of "Cannot read properties of undefined (reading 'end')" recurring in DIFFERENT
      // unrelated sections each time (`business`'s parallax scrub one run, `markets`'s prose
      // reveal the next) — the throwing call is never actually the broken one; some earlier,
      // already-dead trigger sitting in the registry is. Clearing the registry before this
      // effect creates anything of its own removes that leftover state at its source, rather
      // than only catching the symptom downstream (the per-call `run()`/`safeRefresh()`
      // guards below stay as a second line of defence, not a replacement for this).
      ScrollTrigger.getAll().forEach((t) => t.kill())

      // CLAIM OWNERSHIP BEFORE CREATING ANYTHING.
      //
      // CSS animations beat inline styles, so while `.spread`, `.wipe`, `.draw-x` etc.
      // are still running under `animation-timeline: view()`, they silently override
      // every transform GSAP writes — the panels in §03 stayed invisible while their
      // divider drew, because the CSS keyframes owned `transform` and GSAP owned
      // `opacity`. Two sources of truth for one element, which is the exact failure the
      // old CSS-primary/GSAP-fallback split produced.
      //
      // `[data-gsap]` switches the whole scroll-timeline layer off (globals.css), leaving
      // it as the pre-hydration fallback it is meant to be. `.glow`/`.glowl` are
      // deliberately NOT gated: they animate `color`, which GSAP never touches here.
      document.documentElement.setAttribute('data-gsap', '')

      const splits: SplitResult[] = []
      const isMobile = window.matchMedia('(max-width: 767px)').matches

      // If setup throws part-way, [data-gsap] has already switched the CSS fallback off
      // and some elements may be sitting at their `from` state — i.e. invisible copy on a
      // page whose entire argument is machine readability. Hand the page back intact.
      //
      // Each section is called through `run()` rather than directly: a `gsap.context()`
      // callback is one synchronous function, so an uncaught throw from ANY single section
      // used to abort every section queued after it — one bad ScrollTrigger in `business()`
      // silently meant Method, Ranking, Now, Questions, Enquiry and the footer never got
      // their reveals at all, with no error visible outside dev's console. A section's
      // motion is an enhancement on top of server-rendered, readable-without-JS copy, so
      // one section failing must cost that section's polish, never every section after it.
      const run = (label: string, fn: () => void) => {
        try {
          fn()
        } catch (err) {
          if (process.env.NODE_ENV === 'development') console.error(`[motion] ${label} failed`, err)
        }
      }

      let ctx: gsap.Context
      try {
        ctx = gsap.context(() => {
          const api = { gsap, ScrollTrigger, isMobile }
          // order matters only for the bridges: they must exist before the sections that
          // read `data-zone` resolve their timing tokens.
          run('zoneBridges', () => S.zoneBridges(api))
          run('glowTracks', () => S.glowTracks(api))

          run('statement', () => S.statement(api, splits)) //  §02  zone 0
          run('seoAeo', () => S.seoAeo(api, splits)) //         §03  zone 0
          run('understood', () => S.understood(api, splits)) // §04  zone 0 — the scrub
          run('markets', () => S.markets(api, splits)) //       §06  zone 3 (task 03: white) — includes §08 VideoBand
          run('method', () => S.method(api, splits)) //         §07  zone 3 (task 03: white) — the rail
          run('business', () => S.business(api, splits)) //     §09  zone 0 (task 03: black) — the open slot
          run('ranking', () => S.ranking(api, splits)) //       §10  zone 0 (task 03: black)
          run('now', () => S.now(api, splits)) //                §11  zone 0 (task 03: black)
          run('questions', () => S.questions(api, splits)) //    §12  zone 3 — the empty slot
          run('enquiry', () => S.enquiry(api, splits)) //        §13  zone 3
          run('footer', () => S.footer(api)) //                  §14  zone 0 (hardcoded — it is outside the zone system)

          run('bridgeExits', () => S.bridgeExits(api)) // last: reads elements the sections above have already set up
        })
      } catch (err) {
        document.documentElement.removeAttribute('data-gsap')
        splits.forEach((s) => s.restore())
        if (process.env.NODE_ENV === 'development') console.error('[motion] setup failed', err)
        return
      }

      // `ScrollTrigger.refresh()` re-measures and re-sorts EVERY trigger on the page, not
      // just the ones this session created — so a stale ScrollTrigger left behind by a Fast
      // Refresh remount (a known category of friction between GSAP's page-level trigger
      // registry and HMR, which doesn't tear that registry down the way it tears down React
      // state) can make ANY refresh() call throw, not just the initial one. Every call site
      // below goes through this so a bad entry costs a missed re-measure, never an uncaught
      // top-level error — none of these run inside a React render, so an uncaught throw here
      // would otherwise show as a raw console error with no error-boundary safety net at all.
      const safeRefresh = () => {
        try {
          ScrollTrigger.refresh()
        } catch (err) {
          if (process.env.NODE_ENV === 'development') console.error('[motion] ScrollTrigger.refresh failed', err)
        }
      }

      safeRefresh()

      /**
       * Refresh again once every image has actually laid out.
       *
       * `document.fonts.ready` only guarantees type metrics. Several sections are metres of
       * scroll tall and full of images, so their height is still settling after that — and a
       * scrubbed range measured against a stale height runs out before the reader reaches the
       * end of the content, which reads as the animation snapping shut part-way. §07's rail
       * and route were doing exactly that.
       */
      const refreshOnLoad = () => safeRefresh()
      if (document.readyState !== 'complete') {
        window.addEventListener('load', refreshOnLoad, { once: true })
      }

      let resizeTimer: ReturnType<typeof setTimeout> | undefined
      let lastWidth = window.innerWidth

      const onResize = () => {
        // ignore the mobile URL-bar collapse: refreshing on it jumps every iOS scroll
        if (Math.abs(window.innerWidth - lastWidth) < 24) return
        lastWidth = window.innerWidth
        clearTimeout(resizeTimer)
        resizeTimer = setTimeout(safeRefresh, 180)
      }

      /**
       * REVEAL INSURANCE.
       *
       * GSAP's ticker is rAF-driven, so a backgrounded tab can leave an entrance frozen
       * part-way. `once` + `fastScrollEnd` handle fast scrolling, but not a tween that was
       * mid-flight when the tab was hidden and whose trigger the reader has since scrolled
       * clean past. The visible symptom is the exact failure this project exists to remove:
       * a section with half its content missing.
       *
       * So on every return to the page, any non-scrubbed entrance whose trigger is already
       * behind the reader is snapped to its end state. Tweens still in view are left alone
       * — they resume normally and the reader sees them play.
       */
      const completeStranded = () => {
        try {
          for (const t of ScrollTrigger.getAll()) {
            const anim = t.animation
            if (!anim || t.vars.scrub) continue
            if (t.progress > 0 && anim.progress() < 1 && t.scroll() > t.end) anim.progress(1)
          }
        } catch (err) {
          if (process.env.NODE_ENV === 'development') console.error('[motion] completeStranded failed', err)
        }
      }

      const onVisibility = () => {
        if (document.visibilityState === 'visible') completeStranded()
      }

      // bfcache: re-measure against the restored scroll position, but never replay —
      // every entrance is `once` and its state survives in the restored DOM.
      const onPageShow = (e: PageTransitionEvent) => {
        if (e.persisted) {
          safeRefresh()
          completeStranded()
        }
      }

      window.addEventListener('resize', onResize, { passive: true })
      window.addEventListener('orientationchange', onResize, { passive: true })
      window.addEventListener('pageshow', onPageShow)
      document.addEventListener('visibilitychange', onVisibility)

      cleanup = () => {
        clearTimeout(resizeTimer)
        window.removeEventListener('load', refreshOnLoad)
        window.removeEventListener('resize', onResize)
        window.removeEventListener('orientationchange', onResize)
        window.removeEventListener('pageshow', onPageShow)
        document.removeEventListener('visibilitychange', onVisibility)
        // revert() kills every tween and ScrollTrigger made inside the context AND
        // restores the inline styles they set — this is what makes StrictMode's double
        // mount, a reduced-motion flip and a route change all safe.
        ctx.revert()
        // put the original text nodes back, so the copy contract survives in the DOM
        splits.forEach((s) => s.restore())
        document.documentElement.removeAttribute('data-zone')
        // hand the scroll-timeline layer back, so a teardown leaves a working page
        document.documentElement.removeAttribute('data-gsap')
      }
    }

    void start()

    return () => {
      cancelled = true
      cleanup?.()
    }
  }, [])

  return null
}
