import { sections } from '@/content/sections'
import { Container } from '@/components/common/Container'
import { Section } from '@/components/common/Section'
import { Reveal } from '@/components/ui/Reveal'

/**
 * SECTION 01b — the statement band. ONE block.
 *
 * `p3` lives here rather than in the hero: a paragraph strip beneath a hero makes
 * the hero a document (R15). One paragraph, never two columns (R16).
 */
export function Statement() {
  return (
    <Section id="statement" zone={0} divider>
      <Container>
        <div className="grid-12">
          <div className="lg:col-span-7 4xl:col-span-6">
            <span className="rule draw-x" aria-hidden="true" />
            <Reveal as="p" kind="glow" className="mt-6 measure-lead text-lead">
              {sections.s01.p3}
            </Reveal>
          </div>
        </div>
      </Container>
    </Section>
  )
}
