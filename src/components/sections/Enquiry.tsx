import { sections, alts } from '@/content/sections'
import { Container } from '@/components/common/Container'
import { Section } from '@/components/common/Section'
import { SectionHeader } from '@/components/common/SectionHeader'
import { MediaPlate } from '@/components/ui/MediaPlate'
import { Reveal } from '@/components/ui/Reveal'
import { Figure } from '@/components/ui/Figure'
import { EnquirySlot } from './EnquirySlot'

const s = sections.s10

/**
 * SECTION 10 — the conversion, in daylight.
 *
 * `art-resolved` is the light-zone mirror of the hero: the SAME drawing with your
 * brand's row now solid and inside the answer. Empty at the top of the page, filled
 * at the bottom — the argument made twice without a word. Do not let the two drift
 * apart.
 */
export function Enquiry() {
  return (
    <Section id="enquiry" zone={3} divider labelledBy="enquiry-heading">
      <Container>
        <div className="grid-12 gap-y-12">
          <div className="lg:col-span-5">
            <SectionHeader heading={s.heading} id="enquiry-heading" n="10" />
            <Reveal as="p" kind="glowl" className="mt-7 measure text-body">
              {s.p1}
            </Reveal>
            <Reveal as="p" kind="glowl" className="mt-3 measure text-body">
              {s.p2}
            </Reveal>
            {/* BUG-002 B1 — the caption pointing back at the hero drawing is not in the
                content sheet. The callback is already carried by the artwork itself:
                this is the hero plate resolved, on the page's lightest ground. */}
            <Figure className="mt-9">
              <MediaPlate
                src="/images/art-resolved.webp"
                alt={alts.resolved}
                ratio="16 / 10"
                sizes="(max-width: 1023px) 100vw, 34vw"
              />
            </Figure>
          </div>

          <div className="lg:col-span-6 lg:col-start-7">
            <EnquirySlot />
          </div>
        </div>
      </Container>
    </Section>
  )
}
