'use client'

import Link from 'next/link'
import { useEffect } from 'react'
import { Container } from '@/components/common/Container'
import { Button } from '@/components/common/Button'

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error) }, [error])
  return (
    <div className="zone-0 bg-[color:var(--ground)]">
      <Container>
        <div className="flex min-h-[70svh] flex-col justify-center py-sec">
          <span className="rule" aria-hidden="true" />
          <h1 className="mt-8 measure text-h1 text-[color:var(--fg)]">
            Something on this page failed to load.
          </h1>
          <p className="mt-5 measure text-body text-[color:var(--fg-muted)]">
            Nothing you did caused it. Try again — if it keeps happening, the page has a fault and we
            want to know.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Button variant="primary" onClick={reset}>Try again</Button>
            <Link href="/" className="tap inline-flex items-center rounded-sm border border-[color:var(--hairline-strong)] px-6 text-label uppercase text-[color:var(--fg)]">
              Back to the start
            </Link>
          </div>
        </div>
      </Container>
    </div>
  )
}
