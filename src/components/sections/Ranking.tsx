import { sections, alts } from '@/content/sections'
import { Container } from '@/components/common/Container'
import { Section } from '@/components/common/Section'
import { SectionHeader } from '@/components/common/SectionHeader'
import { MediaPlate } from '@/components/ui/MediaPlate'
import { PullQuote } from '@/components/ui/PullQuote'
import { Reveal } from '@/components/ui/Reveal'

const s = sections.s07

/**
 * SECTION 07 — the "I already rank" objection.
 *
 * Zone 0 (task 03: black chunk — was zone 2 before the selective black/white
 * theming pass).
 *
 * The claim is carried by the copy and two dedicated photo plates — a trophy
 * (`art-ranking-trophy.webp`, "ranking well is real") and a microphone
 * (`art-ranking-conversation.webp`, "AEO is being part of the conversation") — rather
 * than by a chart (task 04, BUG-104: an earlier unlabeled bar-chart version of this
 * read as two disconnected lines). These two used to be `art-rank.webp` and
 * `art-resolved.webp` shared from other sections, cropped 4:5/16:10 photos forced into
 * this section's 3:4 boxes; task 09's follow-up replaced them with images built for
 * this exact ratio.
 */
export function Ranking() {
  return (
    <Section id="ranking" zone={0} divider labelledBy="ranking-heading">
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
            {/* BUG-104 (tasks/04-decorative-vector-ui-bugs.md) — this used to be an
                unlabeled two-bar chart (no axis, no legend, no numbers) below the quote,
                standing in for the removed labels "RANKED RESULTS" / "AI ANSWERS" /
                "strong" / "barely there". Without them it read as two disconnected lines
                rather than as data, so it was removed — but removing it outright also
                took the column's visual weight with it. This bordered card is the
                replacement: the same real quote (`s.rule`), given a real frame instead of
                a chart, reusing the site's own comparison-panel treatment (SeoAeo.tsx)
                rather than inventing a new device. */}
            <div className="mt-7 border border-[color:var(--hairline)] bg-[color:var(--surface)] p-6 sm:p-8">
              <PullQuote>{s.rule}</PullQuote>
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:col-span-6 lg:col-start-7">
            <MediaPlate src="/images/art-ranking-trophy.webp" alt={alts.rankingTrophy} ratio="3 / 4" sizes="(max-width:639px) 100vw, 24vw" className="mx-auto max-w-xs w-full sm:max-w-none" />
            <MediaPlate src="/images/art-ranking-conversation.webp" alt={alts.rankingConversation} ratio="3 / 4" sizes="(max-width:639px) 100vw, 24vw" className="!border-[color:var(--accent)] mx-auto max-w-xs w-full sm:max-w-none" />
          </div>
        </div>
      </Container>
    </Section>
  )
}
