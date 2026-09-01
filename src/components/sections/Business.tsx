import { sections, alts } from '@/content/sections'
import { Container } from '@/components/common/Container'
import { Section } from '@/components/common/Section'
import { SectionHeader } from '@/components/common/SectionHeader'
import { MediaPlate } from '@/components/ui/MediaPlate'
import { PendingContent, PendingNote } from '@/components/ui/PendingContent'
import { Slot } from '@/components/ui/Slot'
import { Reveal } from '@/components/ui/Reveal'

const s = sections.s06

/**
 * SECTION 06 — the opportunity, made personal.
 *
 * Zone 0 (task 03: black chunk — was zone 2, the page's first light ground, before
 * the selective black/white theming pass; this is now where the white chunk flips
 * back to black).
 *
 * THE REACHABLE SLOT. This section and §09 use the SAME component with opposite
 * outcomes, and that pairing is the strongest idea in the page: here the answer slot
 * is reachable — OUTLINED, never filled, because the copy says "should have a
 * chance", not "will". A fill would promise something the copy does not.
 *
 * All three queries are pending client copy (PRD §6 Q5): the blank service name and
 * the two bracketed placeholders. The dotted underline sits on the blank itself,
 * not the whole sentence.
 */
export function Business() {
  return (
    <Section id="business" zone={0} labelledBy="business-heading">
      <Container>
        <div className="grid-12 gap-y-10">
          <div className="lg:col-span-6">
            <SectionHeader heading={s.heading} id="business-heading" n="06" />
            <Reveal as="p" kind="glowl" className="mt-7 measure-lead text-lead">
              {s.p1}
            </Reveal>
          </div>
          {/* parallax={false}: the default .pl oversize (height:122% !important, plus
              the scroll-scrub drift in lib/motion/sections.ts's parallax()) keeps this
              small side-column image rendered larger than its box via CSS transform,
              which softens it — the browser is upscaling pixels, not fetching a
              sharper source. Same fix as Understood.tsx's crop issue, same cause. */}
          <MediaPlate
            src="/images/art-markets.webp"
            alt={alts.markets}
            ratio="16 / 9"
            focal="70% 50%"
            parallax={false}
            unoptimized
            sizes="(max-width: 1023px) 100vw, 38vw"
            className="lg:col-span-5 lg:col-start-8 mx-auto max-w-md w-full lg:max-w-none"
          />
        </div>

        <div className="mt-14 border-t border-[color:var(--hairline)]">
          {s.panels.map((panel) => (
            <div
              key={panel.answer}
              className="grid items-center gap-6 border-b border-[color:var(--hairline)] py-8 lg:grid-cols-[1fr_190px_260px] lg:gap-10"
            >
              <div>
                <p className="text-label uppercase text-[color:var(--fg-subtle)]">{panel.lead}</p>
                <p className="wipe mt-3 text-quote text-[color:var(--fg)]">
                  {panel.queryA}
                  <PendingContent>{panel.queryPending}</PendingContent>
                  {panel.queryB}
                  <PendingNote />
                </p>
              </div>
              <Slot state="open" />
              <p className="glowl text-small">{panel.answer}</p>
            </div>
          ))}
        </div>

        <p className="wipe mt-14 measure-tight text-statement text-[color:var(--fg)]">{s.close}</p>
      </Container>
    </Section>
  )
}
