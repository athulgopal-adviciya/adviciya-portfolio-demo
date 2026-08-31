import { sections } from '@/content/sections'
import { Container } from '@/components/common/Container'
import { Section } from '@/components/common/Section'
import { SectionHeader } from '@/components/common/SectionHeader'
import { Slot } from '@/components/ui/Slot'
import { cn } from '@/lib/utils'

const s = sections.s09

/**
 * SECTION 09 — the four questions. THE EMPTY SLOT.
 *
 * The mirror of §06: there the slot was reachable, here it stays empty, and that
 * emptiness IS the section. The content is four questions ABOUT the reader that
 * nobody has answered — so the design is the absence of an answer, not four
 * centred sentences, which is how the first build set them.
 *
 * Each slot draws its dashed border as you scroll and then nothing arrives. The
 * emptiness is HELD, not filled. Only the last one fills — with someone else.
 *
 * Do not add a reassuring line here. The next section is the answer; answering it
 * in place releases the pressure one section early.
 */
export function Questions() {
  return (
    <Section id="questions" zone={3} labelledBy="questions-heading">
      <Container>
        <SectionHeader heading={s.heading} id="questions-heading" n="09" />

        <div className="mt-12 border-t border-[color:var(--hairline)]">
          {s.questions.map((q, i) => {
            const last = i === s.questions.length - 1
            return (
              <div
                key={q}
                className="grid items-center gap-6 border-b border-[color:var(--hairline)] py-7 sm:grid-cols-[1fr_220px] sm:gap-10"
              >
                <p
                  className={cn(
                    'wipe text-statement',
                    last ? 'text-[color:var(--fg)]' : 'text-[color:var(--fg-muted)]',
                  )}
                >
                  {q}
                </p>
                {/* BUG-002 D2 — the slots used to be captioned "no answer" and, on the
                    last row, "someone else". Neither is in the content sheet, and the
                    last question already says "Or will someone else take that
                    opportunity?" in the client's own words two inches to the left. The
                    dashed empty box and the one filled box carry it. */}
                <Slot state={last ? 'taken' : 'empty'} />
              </div>
            )
          })}
        </div>
      </Container>
    </Section>
  )
}
