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
      let ctx: gsap.Context
      try {
        ctx = gsap.context(() => {
          const api = { gsap, ScrollTrigger, isMobile }
          // order matters only for the bridges: they must exist before the sections that
          // read `data-zone` resolve their timing tokens.
          S.zoneBridges(api)
          S.glowTracks(api)

          S.statement(api, splits) // §02  zone 0
          S.seoAeo(api, splits) //    §03  zone 0
          S.understood(api, splits) // §04  zone 0 — the scrub
          S.markets(api, splits) //   §06  zone 1 — includes §08 VideoBand
          S.method(api, splits) //    §07  zone 1 — the rail
          S.business(api, splits) //  §09  zone 2 — the open slot
          S.ranking(api, splits) //   §10  zone 2
          S.now(api, splits) //       §11  zone 2
          S.questions(api, splits) // §12  zone 3 — the empty slot
          S.enquiry(api, splits) //   §13  zone 3
          S.footer(api) //            §14  zone 0 (hardcoded — it is outside the zone system)

          S.bridgeExits(api) // last: reads elements the sections above have already set up
        })
      } catch (err) {
        document.documentElement.removeAttribute('data-gsap')
        splits.forEach((s) => s.restore())
        if (process.env.NODE_ENV === 'development') console.error('[motion] setup failed', err)
        return
      }

      ScrollTrigger.refresh()

      /**
       * Refresh again once every image has actually laid out.
       *
       * `document.fonts.ready` only guarantees type metrics. Several sections are metres of
       * scroll tall and full of images, so their height is still settling after that — and a
       * scrubbed range measured against a stale height runs out before the reader reaches the
       * end of the content, which reads as the animation snapping shut part-way. §07's rail
       * and route were doing exactly that.
       */
      const refreshOnLoad = () => ScrollTrigger.refresh()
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
        resizeTimer = setTimeout(() => ScrollTrigger.refresh(), 180)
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
        for (const t of ScrollTrigger.getAll()) {
          const anim = t.animation
          if (!anim || t.vars.scrub) continue
          if (t.progress > 0 && anim.progress() < 1 && t.scroll() > t.end) anim.progress(1)
        }
      }

      const onVisibility = () => {
        if (document.visibilityState === 'visible') completeStranded()
      }

      // bfcache: re-measure against the restored scroll position, but never replay —
      // every entrance is `once` and its state survives in the restored DOM.
      const onPageShow = (e: PageTransitionEvent) => {
        if (e.persisted) {
          ScrollTrigger.refresh()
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
