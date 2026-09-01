import { sections, alts } from '@/content/sections'
import { Container } from '@/components/common/Container'
import { Section } from '@/components/common/Section'
import { SectionHeader } from '@/components/common/SectionHeader'
import { MediaPlate } from '@/components/ui/MediaPlate'
import { PullQuote } from '@/components/ui/PullQuote'
import { Reveal } from '@/components/ui/Reveal'

const s = sections.s02

/**
 * SECTION 02 — the comparison. FOUR BLOCKS.
 *
 * The structure (R2) is the comparison itself: two equal panels telling the same
 * question twice. On a dark ground they are separated by EDGE, not by one being
 * white — a white panel here would blow out.
 *
 * The supporting row is two DISTINCT paragraphs in a grid — a two-column layout,
 * never `columns-2` text flow, which is banned (R16).
 */
export function SeoAeo() {
  return (
    <Section id="seo-aeo" zone={0} divider labelledBy="seo-aeo-heading">
      <Container>
        <div className="grid-12 gap-y-8">
          <div className="lg:col-span-6">
            <SectionHeader heading={s.heading} id="seo-aeo-heading" n="02" />
            <Reveal as="p" kind="glow" className="mt-7 measure-lead text-lead">
              {s.p1}
            </Reveal>
          </div>
          <div className="lg:col-span-5 lg:col-start-8 lg:self-end">
            <PullQuote>{s.b1}</PullQuote>
          </div>
        </div>

        <div className="mt-16">
          <Reveal as="p" className="text-small text-[color:var(--fg-subtle)]">
            {s.p3}
          </Reveal>
          {/* "SEO asks..." (41 chars) sits on one line at this box width while "AEO
              asks..." (54 chars) wraps to two — that's the actual root cause, not the box
              CSS. Every box-alignment trick (stretch, center, natural-height) was fighting
              the symptom, not the cause. The real fix: give BOTH lines a fixed max-width
              (same word-for-word text, just less width to sit on) tight enough that each
              is FORCED onto two lines at every breakpoint, deterministically — not left to
              however wide the grid column happens to be, which is what let AEO's line
              count vary in the first place. With both boxes always holding two real lines,
              `items-stretch` makes them the same height for a true reason. */}
          <div className="spread relative mt-4 grid items-stretch md:grid-cols-2">
            <div className="border border-[color:var(--hairline)] bg-[color:var(--surface)] p-8 sm:p-10 4xl:p-12">
              <p className="max-w-[25ch] text-statement text-[color:var(--fg-muted)]">{s.seo}</p>
            </div>
            <span
              aria-hidden="true"
              className="draw-y absolute inset-x-0 top-0 z-10 h-[3px] bg-[color:var(--accent)] md:inset-x-auto md:left-1/2 md:h-full md:w-[3px] md:-translate-x-1/2"
            />
            <div className="border border-[color:var(--hairline)] bg-[color:var(--surface)] p-8 shadow-[inset_3px_0_0_0_var(--accent)] sm:p-10 4xl:p-12">
              <p className="max-w-[32ch] text-statement text-[color:var(--fg)]">{s.aeo}</p>
            </div>
          </div>
        </div>

        {/* THE GAP IS THE PLATE'S HEIGHT — it is arithmetic, not spacing.
            At 3 columns (324px) a 4/5 portrait is 405px tall next to 110px of text, so 295px
            of the column is necessarily empty. Alignment cannot remove that; it only decides
            whether the empty sits above, below or split.
            Narrowing the plate to 2 columns (187px) makes it 234px tall and cuts the gap to
            ~124px, while keeping the portrait artwork — whose whole point is an upper dense
            band against a lower sparse one — uncropped. A landscape ratio would have halved
            the gap again but sliced that comparison out of the middle of the image. */}
        <div className="lift mt-16 grid-12 gap-y-10 lg:items-start">
          <p className="glow measure text-body lg:col-span-5">{s.p2}</p>
          <p className="glow measure text-body lg:col-span-4 lg:col-start-6">{s.p4}</p>
          <MediaPlate
            src="/images/art-rank.webp"
            alt={alts.rank}
            ratio="4 / 5"
            sizes="(max-width: 1023px) 100vw, 16vw"
            className="pl-deep lg:col-span-2 lg:col-start-11 mx-auto max-w-xs w-full lg:max-w-none"
          />
        </div>
      </Container>
    </Section>
  )
}
