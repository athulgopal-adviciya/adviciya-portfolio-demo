import { SITE_URL } from '@/lib/constants'
import { sections } from '@/content/sections'
import { ZoneBridge } from '@/components/common/ZoneBridge'
import { Intro } from '@/components/sections/Intro'
import { Statement } from '@/components/sections/Statement'
import { SeoAeo } from '@/components/sections/SeoAeo'
import { Understood } from '@/components/sections/Understood'
import { Markets } from '@/components/sections/Markets'
import { Method } from '@/components/sections/Method'
import { Business } from '@/components/sections/Business'
import { Ranking } from '@/components/sections/Ranking'
import { Now } from '@/components/sections/Now'
import { Questions } from '@/components/sections/Questions'
import { Enquiry } from '@/components/sections/Enquiry'

/**
 * The page runs in selective black/white chunks (task 03): black for the hero and
 * opening argument (intro -> understood), white for markets/method, back to black for
 * business -> now, white again for the close (questions, enquiry). Each chunk change
 * is a 120px gradient bridge carrying no content, so the change is felt, not stepped —
 * see tasks/03-selective-theming.md for the full plan and readability checklist.
 *
 * Every word is server-rendered: this page argues for machine readability, so it
 * must itself be readable without JavaScript (PRD §9).
 */
export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@graph': [
              {
                '@type': 'Organization',
                '@id': `${SITE_URL}/#organization`,
                name: 'Adviciya',
                url: SITE_URL,
                logo: `${SITE_URL}/brand/logo-onlight.png`,
              },
              {
                '@type': 'Service',
                name: 'Answer Engine Optimisation (AEO)',
                serviceType: 'Answer Engine Optimisation',
                provider: { '@id': `${SITE_URL}/#organization` },
                areaServed: [
                  'Saudi Arabia',
                  'United Arab Emirates',
                  'United Kingdom',
                  'United States',
                  'Europe',
                ],
                description: sections.s01.p1,
              },
              {
                // Only the three headings that are genuinely questions ANSWERED in
                // the copy. Section 09's four questions are deliberately unanswered
                // on the page — marking them up as answered would be false data.
                '@type': 'FAQPage',
                mainEntity: [
                  { '@type': 'Question', name: sections.s02.heading,
                    acceptedAnswer: { '@type': 'Answer', text: sections.s02.p2 } },
                  { '@type': 'Question', name: sections.s07.heading,
                    acceptedAnswer: { '@type': 'Answer', text: sections.s07.p3 } },
                  { '@type': 'Question', name: sections.s08.heading,
                    acceptedAnswer: { '@type': 'Answer', text: sections.s08.p2 } },
                ],
              },
            ],
          }),
        }}
      />

      <Intro />
      <Statement />
      <SeoAeo />
      <Understood />

      <ZoneBridge from={0} to={3} />
      <Markets />
      <Method />

      <ZoneBridge from={3} to={0} />
      <Business />
      <Ranking />
      <Now />

      <ZoneBridge from={0} to={3} />
      <Questions />
      <Enquiry />
    </>
  )
}
