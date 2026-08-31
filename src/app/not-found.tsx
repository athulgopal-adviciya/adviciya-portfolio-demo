import Link from 'next/link'
import { Container } from '@/components/common/Container'

export const metadata = { title: 'Page not found — Adviciya' }

export default function NotFound() {
  return (
    <div className="zone-0 bg-[color:var(--ground)]">
      <Container>
        <div className="flex min-h-[70svh] flex-col justify-center py-sec">
          <span className="rule" aria-hidden="true" />
          <h1 className="mt-8 measure text-h1 text-[color:var(--fg)]">
            That page is not part of this site.
          </h1>
          <p className="mt-5 measure text-body text-[color:var(--fg-muted)]">
            The Adviciya AEO page is a single page, and everything on it is reachable from the top.
          </p>
          <Link
            href="/"
            className="tap mt-8 inline-flex w-fit items-center rounded-sm bg-red px-7 text-label uppercase text-red-contrast"
          >
            Back to the start
          </Link>
        </div>
      </Container>
    </div>
  )
}
