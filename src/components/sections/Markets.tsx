import { sections, alts } from '@/content/sections'
import { Container } from '@/components/common/Container'
import { SectionHeader } from '@/components/common/SectionHeader'
import { PullQuote } from '@/components/ui/PullQuote'
import { Reveal } from '@/components/ui/Reveal'
import { Figure } from '@/components/ui/Figure'
import { Draw } from '@/components/ui/Draw'
import { VideoBand } from './VideoBand'

const s = sections.s04

/**
 * SECTION 04 — the frame widens to many markets. Zone 1.
 *
 * The copy says the way a question is phrased changes from country to country.
 * That is a mechanism, and in the first build it was carried by a sentence — so
 * three phrasings now converge on one intent.
 *
 * The phrasings in the figure are ILLUSTRATIVE and marked as such: they are ours,
 * not the writer's, and PRD §6 governs page copy, not diagram samples.
 */
export function Markets() {
  return (
    <section
      id="markets"
      aria-labelledby="markets-heading"
      data-zone={1}
      className="zone-1 bg-[color:var(--ground)] pb-sec"
    >
      <Container>
        <div className="pt-sec pb-12">
          <SectionHeader heading={s.heading} id="markets-heading" n="04" />
          <Reveal as="p" kind="glow" className="mt-7 measure-lead text-lead">
            {s.b1} {s.b2}
          </Reveal>
        </div>
      </Container>

      <VideoBand />

      <Container>
        <div className="grid-12 gap-y-10 pt-12">
          <p className="glow measure text-body lg:col-span-5">{s.p3}</p>
          <div className="lg:col-span-6 lg:col-start-7">
            <PullQuote>{s.b3}</PullQuote>
          </div>
        </div>

        <div className="grid-12 gap-y-10 pt-12">
          <p className="glow measure text-body lg:col-span-5">{s.p4}</p>
          <div className="flex flex-col gap-6 lg:col-span-6 lg:col-start-7">
            <p className="glow measure text-body">{s.p5}</p>
            <p className="glow measure text-body">{s.p6}</p>
            <p className="glow measure text-body">
              {s.p7a}
              <em className="not-italic font-medium text-[color:var(--fg)]">{s.p7b}</em>
              {s.p7c}
            </p>
          </div>
        </div>

        {/* BUG-002 B3/C3 — this figure carried THREE fabricated customer queries, one
            each in Arabic, English and French, under invented market labels, plus an
            "ONE INTENT" caption and a trailing "→ one answer you have to be in". None of
            it is in the content sheet; inventing a customer's words on a page about
            being quoted accurately was the worst of it.
            The claim survives as geometry. Three entry rules of DIFFERENT lengths, set
            at different heights and drawn in three weights — three phrasings, visibly
            not the same phrasing — bend into one crimson block. The paragraph beside it
            ("Every market is different… Even the way they phrase a question can change
            from one country to another") is the caption, in the client's own words. */}
        <Figure className="mt-16">
          <Draw>
            <svg
              viewBox="0 0 1120 210"
              role="img"
              aria-label={alts.markets}
              className="w-full"
            >
              {/* the three phrasings: same destination, visibly different shapes */}
              <g stroke="var(--fg-subtle)" fill="none">
                <path data-draw d="M170 42 H560 C620 42 620 105 680 105" strokeWidth="1" />
                <path data-draw d="M60 105 H680" strokeWidth="2" />
                <path data-draw d="M290 168 H560 C620 168 620 105 680 105" strokeWidth="1.5" />
              </g>
              {/* each phrasing starts somewhere different — the open markers are where a
                  question is asked, and no two sit on the same edge */}
              <g fill="none" stroke="var(--fg-subtle)" strokeWidth="1.5">
                <rect x="160" y="35" width="10" height="14" />
                <rect x="50" y="98" width="10" height="14" />
                <rect x="280" y="161" width="10" height="14" />
              </g>
              <rect x="680" y="78" width="150" height="54" fill="none" stroke="var(--accent)" strokeWidth="3" />
              {/* one intent, arrived at: a single filled mark, and one rule out */}
              <rect x="698" y="97" width="16" height="16" fill="var(--accent)" />
              <path d="M830 105 H1000" stroke="var(--accent)" strokeWidth="1.5" opacity="0.45" />
            </svg>
          </Draw>
        </Figure>

        <div className="mt-16 grid-12 gap-y-8">
          <p className="glow measure text-body lg:col-span-5">{s.p8}</p>
          <p className="wipe measure-tight text-statement text-[color:var(--fg)] lg:col-span-6 lg:col-start-7">
            {s.b4}
          </p>
        </div>

      </Container>
    </section>
  )
}
