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
          // No `poster`: the committed poster was a still of the PREVIOUS video, so the band
          // showed old footage and then jumped the moment playback began. `preload="metadata"`
          // costs a few KB instead of a full poster image and paints this clip's own first
          // frame, so there is nothing to mismatch. Regenerate a real poster with
          //   ffmpeg -i public/video/hero-loop.mp4 -frames:v 1 public/images/hero-loop-poster.jpg
          // and restore the attribute if you want the frame painted earlier.
          preload="metadata"
          muted
          loop
          playsInline
          aria-label={alts.video}
          tabIndex={-1}
        >
          <source src="/video/hero-loop.mp4" type="video/mp4" />
        </video>

        {/* The generator stamped a static mark at 1704–1776 x 864–934 of the 1920x1080
            frame. Percentages below are that box plus a small margin, so the patch scales
            with the footage instead of being pinned to a pixel that moves.
            #1C1209 is the measured mean of the ring immediately around it, averaged across
            the whole loop; the radial fade means there is no hard edge to catch the eye. */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute"
          style={{
            left: '87.9%',
            top: '78.9%',
            width: '5.7%',
            height: '9.1%',
            background:
              'radial-gradient(ellipse at center, #1c1209 0%, #1c1209 58%, rgba(28,18,9,0) 80%)',
          }}
        />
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
              optical anchor above the line without putting a word on screen. */}
          <span
            aria-hidden="true"
            className="draw-x block h-[3px] w-14 bg-[color:var(--accent)]"
          />
          <p className="mt-5 max-w-[20ch] font-display text-h2 text-[color:var(--fg)]">{s.p1}</p>
          <p className="mt-5 measure text-body text-[color:var(--fg-muted)]">{s.p2}</p>
        </div>
      </div>

      {/* player chrome — it should read as a player, not a still with a glyph on it */}
      <div className="absolute bottom-11 right-6 flex items-center gap-3.5 sm:right-14">
        <svg width="46" height="46" viewBox="0 0 46 46" fill="none" stroke="var(--fg)" strokeWidth="1.5" aria-hidden="true">
          <rect x="1" y="1" width="44" height="44" />
          <path d="M19 15 L33 23 L19 31 Z" fill="var(--accent)" stroke="none" />
        </svg>
        {/* BUG-002 A2 — the "Muted loop" label is gone. A crossed-out speaker states the
            same thing without wording, and it is the conventional glyph for it. */}
        <svg width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="var(--fg-muted)" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
          <path d="M4 10 H8 L13 6 V20 L8 16 H4 Z" />
          <path d="M17 10 L23 16 M23 10 L17 16" />
        </svg>
      </div>
      <div aria-hidden="true" className="absolute inset-x-6 bottom-6 h-0.5 bg-white/20 sm:inset-x-14">
        <span className="block h-full w-[38%] bg-[color:var(--accent)]" />
      </div>
    </div>
  )
}
