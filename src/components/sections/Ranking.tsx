import { sections, alts } from '@/content/sections'
import { Container } from '@/components/common/Container'
import { Section } from '@/components/common/Section'
import { SectionHeader } from '@/components/common/SectionHeader'
import { MediaPlate } from '@/components/ui/MediaPlate'
import { PullQuote } from '@/components/ui/PullQuote'
import { Reveal } from '@/components/ui/Reveal'
import { Figure } from '@/components/ui/Figure'
import { Draw } from '@/components/ui/Draw'

const s = sections.s07

/**
 * SECTION 07 — the "I already rank" objection.
 *
 * The claim is a measurable difference, so it gets an axis rather than an
 * assertion: strong on one measure, barely there on the other. Same brand, two
 * measurements.
 */
export function Ranking() {
  return (
    <Section id="ranking" zone={2} divider labelledBy="ranking-heading">
      <Container>
        <div className="grid-12 items-center gap-y-12">
          <div className="lg:col-span-5">
            <SectionHeader heading={s.heading} id="ranking-heading" n="07" hang />
            <Reveal as="p" kind="glowl" className="mt-7 measure text-body">
              {s.p1}
            </Reveal>
            <Reveal as="p" kind="glowl" className="mt-5 measure text-body">
              {s.p2}
            </Reveal>
            <Reveal as="p" kind="glowl" className="mt-5 measure text-body">
              {s.p3}
            </Reveal>
            <PullQuote className="mt-7">{s.rule}</PullQuote>

            {/* BUG-002 B4/C4 — the caption and the four bar labels ("RANKED RESULTS",
                "AI ANSWERS", "strong", "barely there") are not in the content sheet.
                The three sheet paragraphs stacked immediately above this chart say
                exactly what the two bars are, so the chart states only the measurement:
                two bars on one shared track, one running nearly the full width solid,
                one stopping at a tenth of it and dashed. The tick at the top bar's end
                and the empty track behind the bottom one are what make the second bar
                read as a shortfall rather than as a second, smaller thing. */}
            <Figure className="mt-8">
              <Draw>
                <svg viewBox="0 0 430 130" role="img" aria-label={alts.rank} className="w-full">
                  <g stroke="var(--hairline-strong)" strokeWidth="1.5" fill="none">
                    <path d="M0 40 H430" /><path d="M0 96 H430" />
                  </g>
                  <path data-draw d="M0 40 H316" stroke="var(--accent)" strokeWidth="8" fill="none" />
                  <path data-draw d="M0 96 H44" stroke="var(--accent)" strokeWidth="8" fill="none" strokeDasharray="3 9" />
                  {/* where the first bar reaches — the distance the second one does not */}
                  <path d="M316 24 V56" stroke="var(--fg-subtle)" strokeWidth="1.5" />
                  <path d="M316 80 V112" stroke="var(--fg-subtle)" strokeWidth="1.5" strokeDasharray="2 6" opacity="0.7" />
                </svg>
              </Draw>
            </Figure>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:col-span-6 lg:col-start-7">
            <MediaPlate src="/images/art-rank.webp" alt={alts.rank} ratio="3 / 4" sizes="(max-width:639px) 100vw, 24vw" className="mx-auto max-w-xs w-full sm:max-w-none" />
            <MediaPlate src="/images/art-resolved.webp" alt={alts.resolved} ratio="3 / 4" sizes="(max-width:639px) 100vw, 24vw" className="!border-[color:var(--accent)] mx-auto max-w-xs w-full sm:max-w-none" />
          </div>
        </div>
      </Container>
    </Section>
  )
}
