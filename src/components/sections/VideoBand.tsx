'use client'

import { useEffect, useRef, useState } from 'react'
import { useCalmMotion } from '@/hooks/useCalmMotion'
import { sections, alts } from '@/content/sections'

const s = sections.s04

/**
 * THE BRAND VIDEO BAND — PRD E14, the one place the supplied footage belongs, and
 * the page's only real photograph.
 *
 * Deliberately NO `autoplay` attribute: playback starts from an IntersectionObserver
 * when the band is in view, pauses when it leaves, and never starts at all under
 * reduced motion — where the poster is the complete, finished experience.
 *
 * The poster is what paints first and what LCP measures; `preload="none"` keeps the
 * video off the critical path entirely.
 */
export function VideoBand() {
  const ref = useRef<HTMLVideoElement>(null)
  const mode = useCalmMotion()
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setInView(e?.isIntersecting ?? false), {
      rootMargin: '10% 0px',
      threshold: 0.15,
    })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (mode === 'calm') { el.pause(); return }
    if (inView) void el.play().catch(() => undefined)
    else el.pause()
  }, [inView, mode])

  // bfcache restores a paused <video> WITHOUT remounting, so the effect above never re-runs
  // and the band would sit frozen on a poster the visitor has already watched play. This is
  // the one place a restore needs more than a scroll refresh.
  useEffect(() => {
    const onPageShow = (e: PageTransitionEvent) => {
      const el = ref.current
      if (!e.persisted || !el || mode === 'calm') return
      if (inView) void el.play().catch(() => undefined)
    }
    window.addEventListener('pageshow', onPageShow)
    return () => window.removeEventListener('pageshow', onPageShow)
  }, [inView, mode])

  return (
    <div className="relative flex h-[420px] w-full items-center justify-center overflow-hidden sm:h-[520px] 4xl:h-[560px]">
      {/* THE COVER BOX.
          This replicates `object-cover` as a real element instead of a paint rule:
          `aspect-video` + `min-w-full` + `min-h-full` + centred is exactly the geometry
          object-cover produces, so the box is always the video's true rendered frame.

          It exists so that anything positioned inside it tracks the video's own
          coordinate space at every viewport. Positioning a patch against the BAND
          instead would drift, because the band crops a different slice of the frame at
          every width — at 1920 it cuts the bottom 26%, at 768 it cuts nothing. */}
      {/* Centred by the band's flexbox, NOT by a transform. An earlier version used
          `left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2`; the translate did not apply,
          so the box hung off the centre by half its size and the band showed the wrong
          corner of the footage. Flex centring needs no transform, so GSAP's scroll scale
          is also free to own `transform` outright without fighting it. */}
      <div
        data-video-box
        className="relative aspect-video min-h-full min-w-full shrink-0"
      >
        <video
          ref={ref}
          // the box is already 16:9, so cover is a no-op for 16:9 footage — it is here so a
          // future clip with a different ratio fills rather than stretches
          className="block h-full w-full object-cover"
          // task 09: regenerated from the current hero-loop.mp4 (the generator-stamp watermark
          // was cropped out of the source video itself first, via ffmpeg's delogo filter — see
          // tasks/09 — so the poster and the video agree; no more stale-still mismatch.
          poster="/images/hero-loop-poster.jpg"
          preload="metadata"
          muted
          loop
          playsInline
          aria-label={alts.video}
          tabIndex={-1}
        >
          <source src="/video/hero-loop.mp4" type="video/mp4" />
        </video>

        {/* The CSS patch that used to sit here masked the generator's stamped mark at
            1704–1776 x 864–934 of the previous clip's 1920x1080 frame with a matching
            radial-gradient fill — a workaround for not having a video tool available at
            the time. Task 09 replaced it: the current hero-loop.mp4 has that mark cropped
            out of the source file itself (ffmpeg delogo, same region), which is more
            robust than a CSS mask — it can't drift out of alignment if the footage's crop
            or scroll-scale changes. If a future clip re-introduces a stamp, fix it in the
            source video again rather than re-adding a CSS patch here. */}
      </div>

      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{ background: 'linear-gradient(90deg, rgba(26,24,23,0.95) 8%, rgba(26,24,23,0.30) 100%)' }}
      />

      <div className="absolute inset-0 flex items-center">
        <div className="container">
          {/* BUG-002 A1 — a build note ("hero-loop.mp4 · plays on view · …") was set here
              in accent red over the film. The accent rule replaces it: it holds the same
              optical anchor above the line without putting a word on screen.
              `bg-red` (#961111) — the same fixed brand red the primary CTA button uses
              everywhere (`Button.tsx`'s `bg-red`), not the zone-relative `--accent` and not
              `red-bright`: this is the one red people actually see repeated across the
              site, regardless of which zone a section is in. */}
          <span
            aria-hidden="true"
            className="draw-x block h-[3px] w-14 bg-red"
          />
          <p className="mt-5 max-w-[20ch] font-display text-h1 text-red drop-shadow-[0_2px_12px_rgba(0,0,0,0.6)]">
            {s.p1}
          </p>
          {/* Title (`s.p1`) is red; this description line stays white — fixed off-white
              rather than the zone-relative `var(--fg)`, since this band sits inside
              `Markets.tsx`'s zone-3 (light) section and `--fg` there resolves to near-black
              text meant for a white page background, not this permanently-dark band. */}
          <p className="mt-5 measure text-lead text-[#f7f5f3] drop-shadow-[0_1px_8px_rgba(0,0,0,0.6)]">
            {s.p2}
          </p>
        </div>
      </div>

      {/* BUG-106 (tasks/04-decorative-vector-ui-bugs.md) — this used to be a fake video
          player: a play-button glyph, a crossed-out-speaker "muted" glyph, and a partial
          progress bar, none of them wired to anything. A real, working mute toggle was
          tried here next (task 04 correction pass) but the client doesn't want sound
          control on this clip at all — the video is silent ambient b-roll, not a video
          with an audio track anyone needs to manage. No chrome at all is the right call:
          the video plays itself on scroll and needs nothing from the visitor. */}
    </div>
  )
}
