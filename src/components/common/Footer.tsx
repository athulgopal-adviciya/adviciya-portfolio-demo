import Image from 'next/image'
import { SECTIONS, CONTACT_EMAIL } from '@/lib/constants'
import { Container } from './Container'
import { FooterField } from './FooterField'

/**
 * The footer, on zone 0 — the page closes where it opened.
 *
 * PRD F8, no dead links: Privacy/Terms/Cookie links are OMITTED until the client
 * confirms real URLs (Q2), socials likewise (Q3), and the contact slot renders
 * NOTHING when the env var is unset (Q8) rather than an invented address.
 *
 * BUG-002 A3/A4/A5 — the absence used to be explained by a visible note to the build
 * team ("Privacy, Terms and Cookie links appear here once the URLs are confirmed…"),
 * and the baseline carried a markets strip lifted from the PRD. Neither is in the
 * content sheet, so both are gone: the links are simply absent, which is what "no dead
 * links" looks like to a visitor. That leaves two columns, so the grid is stated as two
 * rather than left as a three-column rule with a hole at the end of it.
 */
export function Footer() {
  const year = new Date().getFullYear()
  return (
    <footer className="zone-0 relative overflow-hidden bg-[color:var(--ground)] pt-16 pb-8">
      <FooterField />
      <Container className="relative">
        <div className="grid gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)]">
          <div className="flex flex-col gap-5">
            {/* `self-start` is load-bearing: this sits in a `flex flex-col`, whose default
                `align-items: stretch` overrides `w-auto` and pulls the logo to the full
                column width — the mark was rendering horizontally stretched. The header's
                logo escapes it only because it lives in a row flex with `items-center`.
                width/height are the file's true 720x141, so the intrinsic ratio is exact. */}
            <Image
              src="/brand/logo-ondark.png"
              alt="Adviciya"
              width={720}
              height={141}
              className="h-[26px] w-auto self-start"
            />
            {CONTACT_EMAIL ? (
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="w-fit text-body text-[color:var(--fg-muted)] underline decoration-[color:var(--accent)] underline-offset-[6px] transition-colors hover:text-[color:var(--fg)]"
              >
                {CONTACT_EMAIL}
              </a>
            ) : null}
          </div>

          <nav aria-label="Sections">
            <ul className="grid grid-cols-1 gap-x-10 sm:grid-cols-2">
              {SECTIONS.map((s) => (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    className="inline-block py-2 text-small text-[color:var(--fg-muted)] transition-colors hover:text-[color:var(--fg)]"
                  >
                    {s.navLabel}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-6 border-t border-[color:var(--hairline)] pt-6">
          <span className="text-small text-[color:var(--fg-subtle)]">© {year} Adviciya</span>
        </div>
      </Container>
    </footer>
  )
}
