import { sections, alts } from '@/content/sections'
import { Container } from '@/components/common/Container'
import { Section } from '@/components/common/Section'
import { SectionHeader } from '@/components/common/SectionHeader'
import { MediaPlate } from '@/components/ui/MediaPlate'
import { Reveal } from '@/components/ui/Reveal'
import { Figure } from '@/components/ui/Figure'
import { splitAfterSentence } from '@/lib/prose'

const s = sections.s08

// p2 runs to six lines at 60ch, over R1. Re-grouped at its first sentence break —
// no word altered, and the gate confirms the join still matches the sheet.
const [p2a, p2b] = splitAfterSentence(sections.s08.p2, 1)

/**
 * SECTION 08 — why now.
 *
 * Zone 0 (task 03: black chunk — was zone 2 before the selective black/white
 * theming pass).
 *
 * No invented urgency: no countdown, no scarcity, no "limited slots". The urgency
 * in this copy is structural — the window exists because the space is not yet
 * competitive — so the window is drawn, and nothing else claims anything.
 */
export function Now() {
  return (
    <Section id="now" zone={0} divider labelledBy="now-heading">
      <Container>
        <div className="grid-12 gap-y-10">
          <div className="lg:col-span-5">
            <SectionHeader heading={s.heading} id="now-heading" n="08" hang />
            <Reveal as="p" kind="glowl" className="mt-7 measure-lead text-lead">
              {s.p1}
            </Reveal>
          </div>
          <div className="flex flex-col gap-5 lg:col-span-6 lg:col-start-7 lg:self-end">
            <p className="glowl measure text-body">{p2a}</p>
            <p className="glowl measure text-body">{p2b}</p>
          </div>
        </div>

        {/* BUG-002 B5 — the caption "The window is widest before the space becomes
            competitive" is not in the content sheet, and the sheet paragraph beside this
            plate already makes the window argument. The plate carries it alone. */}
        <Figure className="mt-14">
          <MediaPlate
            src="/images/art-window.webp"
            alt={alts.window}
            ratio="21 / 9"
            sizes="(max-width: 1023px) 100vw, 92vw"
            className="hidden md:block"
          />
          <MediaPlate
            src="/images/art-window.webp"
            alt={alts.window}
            ratio="16 / 9"
            sizes="100vw"
            className="md:hidden"
          />
        </Figure>

        <div className="mt-14 flex flex-col gap-4">
          <p className="glowl measure text-body">{s.p3}</p>
          <p className="wipe max-w-[22ch] font-display text-h3 text-[color:var(--fg)]">{s.p4}</p>
        </div>
      </Container>
    </Section>
  )
}
