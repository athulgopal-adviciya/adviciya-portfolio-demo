import { sections, alts } from '@/content/sections'
import { Container } from '@/components/common/Container'
import { Section } from '@/components/common/Section'
import { SectionHeader } from '@/components/common/SectionHeader'
import { MediaPlate } from '@/components/ui/MediaPlate'
import { PullQuote } from '@/components/ui/PullQuote'
import { Reveal } from '@/components/ui/Reveal'
import { Figure } from '@/components/ui/Figure'
import { Draw } from '@/components/ui/Draw'

const s = sections.s03

/**
 * SECTION 03 — the mechanism. FOUR BLOCKS, prose budget 140 (R9: a dark ground
 * carries less than a light one).
 *
 * The three "We…" lines are OPERATIONS performed on a question, so they sit on one
 * connected line with the question entering and an answer leaving — not as three
 * adjacent cards, which is how the first build arranged them.
 *
 * Note the reading flow: `p1` sits under its own heading (R20); `p2` is a separate
 * block in the other column. The first build put the heading's own sentence across
 * the gutter from it.
 */
export function Understood() {
  return (
    <Section id="understood" zone={0} divider labelledBy="understood-heading">
      <Container>
        <div className="grid-12 gap-y-8">
          <div className="lg:col-span-5">
            <SectionHeader heading={s.heading} id="understood-heading" n="03" />
            <Reveal as="p" kind="glow" className="mt-7 measure-lead text-lead">
              {s.p1}
            </Reveal>
          </div>
          <div className="flex flex-col gap-7 lg:col-span-6 lg:col-start-7 lg:self-end">
            <p className="glow measure text-body">{s.p2}</p>
            <PullQuote>{s.p3}</PullQuote>
          </div>
        </div>

        {/* the pipeline: a question in, three operations, an answer out */}
        <div className="mt-20">
          <Reveal as="p" kind="glow" className="measure-lead text-lead">
            {s.p4}
          </Reveal>

          {/* BUG-002 B2/C2 — the caption and the "A QUESTION / AN ANSWER / WITH YOU IN
              IT" labels are gone; none of them is in the content sheet. The three sheet
              lines already sit directly beneath this drawing, one under each node, and
              they are the caption. What the drawing keeps is the shape of the claim: a
              plain block enters, three accent nodes act on it, and what leaves is a
              block drawn in accent at 3px — the same weight as the operations, and the
              only heavy outline in the figure. */}
          <Figure className="mt-9">
            <Draw>
              <svg
                viewBox="0 0 1120 170"
                role="img"
                aria-label={alts.pipeline}
                className="w-full"
              >
                <rect x="0" y="66" width="86" height="42" fill="none" stroke="var(--fg-subtle)" strokeWidth="1.5" />
                <g stroke="var(--fg-subtle)" strokeWidth="1.5" fill="none">
                  <path data-draw d="M86 87 H236" />
                  <path data-draw d="M382 87 H532" />
                  <path data-draw d="M678 87 H828" />
                </g>
                <g stroke="var(--accent)" strokeWidth="3" fill="none">
                  <path data-draw d="M236 87 H382" />
                  <path data-draw d="M532 87 H678" />
                  <path data-draw d="M828 87 H974" />
                </g>
                <rect x="230" y="80" width="14" height="14" fill="var(--accent)" />
                <rect x="526" y="80" width="14" height="14" fill="var(--accent)" />
                <rect x="822" y="80" width="14" height="14" fill="var(--accent)" />
                <rect x="974" y="61" width="146" height="52" fill="none" stroke="var(--accent)" strokeWidth="3" />
                {/* the answer, with you in it: the entry block was empty, this one is
                    not — a filled accent mark sits inside it. That, and the 3px accent
                    outline against the entry block's 1.5px neutral one, is the whole
                    before/after, stated without a word. */}
                <rect x="994" y="79" width="16" height="16" fill="var(--accent)" />
                <path d="M1022 87 H1100" stroke="var(--accent)" strokeWidth="1.5" opacity="0.45" />
                <text x="230" y="140" fontSize="28" fontWeight="600" fill="var(--fg-subtle)" fontFamily="var(--font-display)">01</text>
                <text x="526" y="140" fontSize="28" fontWeight="600" fill="var(--fg-subtle)" fontFamily="var(--font-display)">02</text>
                <text x="822" y="140" fontSize="28" fontWeight="600" fill="var(--fg-subtle)" fontFamily="var(--font-display)">03</text>
              </svg>
            </Draw>

            {/* Each act sits under the node that performs it. One render only —
                two copies (desktop grid + mobile list) put the same line in the DOM
                twice, which the content-integrity gate correctly flags.

                The three lines are 39–47 chars, close enough in length that the real
                cause of uneven wrapping wasn't the text — it was the last column being
                `1fr` while the first two are a fixed 296px, so the third line got more
                width than the other two and wrapped to fewer lines. Fixed word-wrap
                simulation confirms `max-w-[28ch]` forces all three onto exactly two
                lines each, regardless of how wide their own column happens to be — same
                fix as SeoAeo's rank/AEO panels. */}
            <div className="lift mt-4 grid gap-6 lg:mt-3 lg:grid-cols-[206px_296px_296px_1fr]">
              <span className="hidden lg:block" />
              {s.acts.map((line) => (
                <p key={line} className="glow max-w-[28ch] text-[1.1875rem] leading-[1.42] lg:pr-11">
                  {line}
                </p>
              ))}
            </div>
          </Figure>
        </div>

        <Draw className="mt-20">
          <div className="relative">
            {/* parallax={false}: the default .pl oversize (height:122%) shrinks this
                box's effective aspect ratio well below the declared 21/9, forcing
                object-fit:cover to crop far more than the image (native ~2.33:1, a
                near-exact match for 21/9) was composed for — symmetric about center,
                so it reads as losing the left edge of the corridor. This is a fixed
                composition, not a scroll-drift candidate, so it doesn't need parallax. */}
            <MediaPlate
              src="/images/art-crawl.webp"
              alt={alts.crawl}
              ratio="21 / 9"
              parallax={false}
              sizes="(max-width: 1023px) 100vw, 92vw"
              className="hidden md:block"
            />
            <MediaPlate
              src="/images/art-crawl.webp"
              alt={alts.crawl}
              ratio="21 / 9"
              parallax={false}
              sizes="100vw"
              className="md:hidden"
            />
          </div>
        </Draw>

        <div className="mt-16 grid-12 gap-y-8">
          <p className="glow measure text-body lg:col-span-5">{s.p5}</p>
          <p className="wipe measure-tight text-statement text-[color:var(--fg)] lg:col-span-6 lg:col-start-7">
            {s.p6}
          </p>
        </div>
      </Container>
    </Section>
  )
}
