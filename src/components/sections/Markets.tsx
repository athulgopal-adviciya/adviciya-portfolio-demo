import { sections } from '@/content/sections'
import { Container } from '@/components/common/Container'
import { SectionHeader } from '@/components/common/SectionHeader'
import { PullQuote } from '@/components/ui/PullQuote'
import { Reveal } from '@/components/ui/Reveal'
import { VideoBand } from './VideoBand'

const s = sections.s04

/**
 * SECTION 04 — the frame widens to many markets. Zone 3 (task 03: white chunk —
 * was zone 1 before the selective black/white theming pass).
 *
 * The copy says the way a question is phrased changes from country to country
 * (`s.p3`). Previously that was also illustrated with a line diagram (three
 * converging phrasing lines); removed per task 04 (BUG-102, revised) as another
 * instance of the unlabeled-line-art pattern — the copy carries the claim on its own.
 */
export function Markets() {
  return (
    <section
      id="markets"
      aria-labelledby="markets-heading"
      data-zone={3}
      className="zone-3 bg-[color:var(--ground)] pb-sec"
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

        {/* BUG-102 (tasks/04-decorative-vector-ui-bugs.md), revised — the first pass at
            this fix only trimmed one stray line off this figure and left the rest: three
            curved lines converging on an outlined box with a filled mark inside it, no
            per-line caption, sitting directly above the closing statement below. Same
            problem as BUG-104's chart — an unlabeled line diagram reading as noise, not
            argument. Removed outright. Second pass: the bare removal also took the
            closing statement's visual weight with it, so it now carries the same
            left-accent-border treatment `PullQuote` uses everywhere else on the page —
            real emphasis reused from the existing design system, not a diagram, not
            empty space. */}

        <div className="mt-16 grid-12 gap-y-8">
          <p className="glow measure text-body lg:col-span-5">{s.p8}</p>
          <p className="wipe measure-tight border-l-[3px] border-[color:var(--accent)] pl-6 text-statement text-[color:var(--fg)] sm:pl-7 lg:col-span-6 lg:col-start-7">
            {s.b4}
          </p>
        </div>

      </Container>
    </section>
  )
}
