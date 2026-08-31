import { sections, alts } from '@/content/sections'
import { Container } from '@/components/common/Container'
import { Section } from '@/components/common/Section'
import { SectionHeader } from '@/components/common/SectionHeader'
import { Button } from '@/components/common/Button'
import { MediaPlate } from '@/components/ui/MediaPlate'
import { PullQuote } from '@/components/ui/PullQuote'
import { PendingContent, PendingNote } from '@/components/ui/PendingContent'
import { Reveal } from '@/components/ui/Reveal'

const s = sections.s05

/**
 * SECTION 05 — the method. The page's signature scroll moment.
 *
 * Zone 3 (task 03: white chunk — was zone 1 before the selective black/white
 * theming pass).
 *
 * The left column is `position: sticky` — NOT pinned and not scroll-jacked. The
 * visitor scrolls normally and can leave at any moment (PRD E3), and every stage's
 * text is in the DOM at all times. A red rail beside the stages fills with scroll,
 * so the sticky column and the scrolling steps read as one system.
 *
 * The intro's second sentence is PENDING CLIENT COPY (PRD §6): it appears to be
 * missing a negation. It renders verbatim and flagged — never guessed, never
 * silently corrected.
 */
export function Method() {
  return (
    <Section id="method" zone={3} divider labelledBy="method-heading">
      <Container>
        <div className="grid-12 gap-y-12">
          <div className="lg:col-span-4">
            {/* The heading is NOT sticky. Heading + plate + rule together are taller than a
                laptop viewport, so sticking them as one block pinned the top and pushed the
                plate's bottom off the screen — it was cropped for the whole section. The
                heading now scrolls away normally and only the plate holds, centred at 14vh,
                where it fits whole. */}
            <SectionHeader heading={s.heading} id="method-heading" n="05" hang />

            <div className="mt-8 lg:sticky lg:top-[14vh] mx-auto max-w-md w-full lg:max-w-none">
              <div className="relative">
                {/* `parallax={false}` is required, not a preference: `.pl img` renders the
                    image at 122% and drifts it, and the overlay below has to sit exactly on
                    the route painted INTO the artwork. A drifting image would slide out from
                    under the line within a few pixels of scroll. */}
                <MediaPlate
                  src="/images/art-method.webp"
                  alt={alts.method}
                  ratio="7 / 8"
                  sizes="(max-width: 1023px) 100vw, 30vw"
                  parallax={false}
                />

                {/* THE ROUTE, traced onto the artwork's OWN line.
                    The image is a raster, so the line baked into it cannot animate. These
                    coordinates are not drawn by eye — they were extracted from the PNG's
                    pixels, so the path lies exactly on the cream route already in the
                    picture. The viewBox is the file's true 1173x1341, and the file's ratio
                    (0.8747) matches the 7/8 frame, so `slice` maps it 1:1 with `object-cover`.

                    Driven by the SAME trigger and range as the crimson rail beside the
                    stages, it repaints the route in accent from the top down as the reader
                    descends — arriving at the red segment the artwork already ends on. The
                    line in the image completes as the stages advance.

                    No hidden state in the markup: without JS it simply renders drawn. */}
                <svg
                  data-method-route
                  aria-hidden="true"
                  viewBox="0 0 1173 1341"
                  preserveAspectRatio="xMidYMid slice"
                  fill="none"
                  className="pointer-events-none absolute inset-0 h-full w-full"
                >
                  <path
                    data-route-line
                    d="M522 88 L522 276 L770 276 L770 530 L434 530 L434 705 L636 705 L636 857 L756 857 L756 1248"
                    stroke="var(--accent)"
                    strokeWidth="5"
                    strokeLinecap="square"
                  />
                </svg>
              </div>

              {/* BUG-002 B6 — "Figure — the five stages as one route" sat here and is not
                  in the content sheet. The numbered rail beside this plate IS the five
                  stages; a label naming them was restating the layout. The accent rule
                  keeps the plate tied to the rail's own accent spine. */}
              <span
                data-plate-rule
                aria-hidden="true"
                className="draw-x mt-4 block h-[3px] w-12 bg-[color:var(--accent)]"
              />
            </div>
          </div>

          <div className="lg:col-span-7 lg:col-start-6">
            <Reveal as="p" kind="glow" className="measure-lead text-lead">
              {s.introA}
              <PendingContent>{s.introPending}</PendingContent>
              <PendingNote />
            </Reveal>

            {/* the rail: one system with the sticky column beside it */}
            <div className="relative mt-12 border-l border-[color:var(--hairline)] pl-11">
              <span
                aria-hidden="true"
                className="draw-y absolute -left-px top-0 h-full w-[3px] bg-[color:var(--accent)]"
              />
              <ol className="flex flex-col gap-16">
                {s.stages.map((st) => (
                  <li key={st.n}>
                    <p className="text-label uppercase text-[color:var(--accent)]">
                      {st.n.padStart(2, '0')}
                    </p>
                    <h3 className="wipe mt-3.5 text-h3 text-[color:var(--fg)]">{st.title}</h3>

                    {st.lines.map((line) => (
                      <p key={line} className="glow measure mt-4 text-body">
                        {line}
                      </p>
                    ))}

                    {'marks' in st && st.marks ? (
                      <ul className="lift mt-5 flex flex-wrap gap-x-7 gap-y-2.5">
                        {st.marks.map((m) => (
                          <li key={m} className="text-quote text-[color:var(--fg)]">{m}</li>
                        ))}
                      </ul>
                    ) : null}

                    {/* stage 5 puts its rule before the closing line — the sheet's order */}
                    {'rule' in st && st.rule && 'ruleFirst' in st ? (
                      <PullQuote className="mt-6">{st.rule}</PullQuote>
                    ) : null}

                    <p className="glow measure mt-5 text-body">{st.close}</p>

                    {'rule' in st && st.rule && !('ruleFirst' in st) ? (
                      <PullQuote className="mt-6">{st.rule}</PullQuote>
                    ) : null}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>

        {/* The primary action had vanished for 4,000px between the hero and the form.
            No copy beside it — every line of the sheet is already used exactly once,
            and repeating one here would fail the content-integrity gate. */}
        <Reveal className="mt-20 border-t border-[color:var(--hairline)] pt-11">
          <Button href="#enquiry" variant="primary">
            {sections.s10.cta}
          </Button>
        </Reveal>
      </Container>
    </Section>
  )
}
