import Image from 'next/image'
import { sections, alts } from '@/content/sections'
import { Container } from '@/components/common/Container'
import { Button } from '@/components/common/Button'
import { Chevron } from '@/components/common/Chevron'
import { SectionHeader } from '@/components/common/SectionHeader'
import { HeroArtMarks } from '@/components/ui/HeroArtMarks'
import { Reveal } from '@/components/ui/Reveal'

const s = sections.s01

/**
 * SECTION 01 — the hero, on zone 0. Archetype H14: a dark ground with one lit
 * object. The lit object is the drawing, and the thing it shows is an absence.
 *
 * FOUR BLOCKS (R15): heading · lead · one button · the artwork. Nothing else —
 * a hero with a paragraph strip under it is a document, so `p3` is its own band.
 *
 * padding-top is 64px, not a section pad: the dead gap under the header was the
 * most visible flaw in the first build.
 */
export function Intro() {
  return (
    <section
      id="intro"
      aria-labelledby="intro-heading"
      data-zone={0}
      // `overflow-x-clip` — the artwork bleeds the right half and the drawing sits in the
      // last grid columns, so nothing in here should be able to push the page wider than
      // the viewport. `clip` rather than `hidden`: it contains overflow without creating a
      // scroll container, so it cannot break sticky positioning elsewhere.
      className="zone-0 relative overflow-x-clip bg-[color:var(--ground)] pt-16 pb-sec"
    >
      <Container>
        <div className="relative grid-12 items-center gap-y-12">
          <div className="lg:col-span-6">
            <SectionHeader as="h1" size="hero" heading={s.heading} id="intro-heading" />
            {/* R20 — the lead sits directly under its own heading, same column block */}
            <Reveal as="p" kind="glow" className="mt-7 measure-lead text-lead">
              {s.p1}
            </Reveal>
            <Reveal className="mt-9">
              <Button href="#enquiry" variant="primary">
                {sections.s10.cta}
              </Button>
            </Reveal>
          </div>

          {/* The right half of the grid is deliberately EMPTY.
              It used to hold a second drawing: a 460x300 SVG of rows converging into an
              answer block with one crimson row stopping short — which is precisely what
              the artwork behind it already draws, at different proportions and in a
              different place. Two answer blocks, two convergences, neither lining up.
              The animation now lives ON the artwork (see [data-art] below), so the copy
              column simply ends here and the drawing has the space to itself. */}
        </div>

        {/* THE HERO ARTWORK — ONE element, repositioned, not two.
            It is 1659x948 (7:4) and it IS the drawing: rows entering from a marker column,
            nine of them curving into an answer block, and one crimson row that stops short.

            ONE, because there used to be two — an absolutely-positioned desktop copy and an
            `lg:hidden` stacked copy, both with `priority`. `display:none` does not cancel a
            fetch and `priority` preloads, so every phone downloaded the desktop plate and
            every desktop downloaded the mobile one. One of the two was always wasted.

            It sits between the copy grid and the questions card, which is exactly where the
            stacked version belongs on mobile. On desktop it lifts out of flow and anchors to
            the section's right edge: `.container` sets no `position`, so `lg:absolute` here
            resolves against the <section>, not against the container or the grid.

            The box carries the artwork's OWN ratio. It previously sat in a `h-[660px] w-1/2`
            box under `object-cover` — 1.09:1 against the art's 1.75:1 — so cover scaled to
            the height and cropped ~19% off each side, and the answer block lives at 84% of
            the width, which put the thing the whole composition converges on off-screen.
            The width cap keeps that block well inside the viewport on very wide monitors.

            The frame and ground are mobile-only: on desktop it is a bleed, not a plate. */}
        <div
          data-art
          className="pointer-events-none relative mt-10 w-full overflow-hidden border border-[color:var(--hairline)] bg-[color:var(--surface)] lg:absolute lg:right-0 lg:top-16 lg:mt-0 lg:w-[50vw] lg:max-w-[1040px] lg:border-0 lg:bg-transparent"
        >
          <div className="relative aspect-[1659/948]">
            <Image
              src="/images/art-hero.webp"
              alt={alts.hero}
              fill
              priority
              sizes="(max-width: 1023px) 100vw, 50vw"
              className="object-cover"
            />

            {/* a soft left edge so the bleed dissolves into the ground instead of ending on
                a seam. Desktop only — on mobile the plate has a frame and wants a hard edge.
                It stops at 16%, clear of the crimson row, which starts at 1.3%. */}
            <div
              className="absolute inset-0 hidden lg:block"
              style={{ background: 'linear-gradient(90deg, #0B0B0A 0%, rgba(11,11,10,0) 16%)' }}
            />

            <HeroArtMarks />
          </div>
        </div>

        {/* the two verbatim questions, overlapping the artwork's edge */}
        <Reveal className="relative z-20 -mt-6 lg:-mt-14">
          <div className="max-w-[760px] border border-[color:var(--hairline)] bg-[color:var(--surface)] p-6 sm:p-8">
            <p className="text-small text-[color:var(--fg-muted)]">{s.p2}</p>
            <div className="mt-5 flex flex-col gap-4 border-t border-[color:var(--hairline)] pt-5">
              {s.queries.map((q) => (
                <p key={q} className="flex items-start gap-3 text-quote text-[color:var(--fg)]">
                  <Chevron className="mt-[0.5em] text-[color:var(--accent)]" />
                  <span>{q}</span>
                </p>
              ))}
            </div>
          </div>
        </Reveal>

        {/* BUG-101 (tasks/04-decorative-vector-ui-bugs.md) — this used to be a thin
            vertical line fading to transparent with a chevron under it, standing in for
            the word "Scroll" that was removed as invented copy. A bare fading line read
            as a stray, unexplained mark rather than a scroll cue. A double chevron is a
            self-explanatory "more below" idiom on its own — no line, no caption needed. */}
        <div className="mt-10 flex flex-col items-start gap-1" aria-hidden="true">
          <svg width="16" height="9" viewBox="0 0 16 9" fill="none">
            <path d="M1 1 L8 8 L15 1" stroke="var(--accent)" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <svg width="16" height="9" viewBox="0 0 16 9" fill="none" className="-mt-2.5 opacity-40">
            <path d="M1 1 L8 8 L15 1" stroke="var(--accent)" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </div>
      </Container>
    </section>
  )
}
