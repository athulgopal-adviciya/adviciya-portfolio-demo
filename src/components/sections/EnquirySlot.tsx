'use client'

import dynamic from 'next/dynamic'
import { ui } from '@/content/sections'
import { CONTACT_EMAIL } from '@/lib/constants'

/**
 * The form is the only part of the page that needs Zod and React Hook Form, and
 * together they were ~320KB loading for every visitor — for a form at the very
 * bottom of a long page. Split out, they are fetched as the reader approaches it.
 *
 * `ssr: false` is safe here because the form is chrome, not page copy: every word
 * of the sheet is server-rendered elsewhere, so the crawlability requirement
 * (PRD §9) is untouched. The <noscript> block below gives a visitor without
 * JavaScript a real way to make contact rather than a form that cannot submit.
 */
const EnquiryForm = dynamic(() => import('./EnquiryForm'), {
  ssr: false,
  loading: () => <FormSkeleton />,
})

function FormSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="border border-[color:var(--hairline)] bg-[color:var(--surface)] p-6 sm:p-10"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        {[0, 1, 2, 3].map((i) => (
          <div key={i}>
            <div className="mb-2 h-3 w-24 bg-[color:var(--hairline)]" />
            <div className="h-12 rounded-sm border border-[color:var(--hairline)]" />
          </div>
        ))}
      </div>
      <div className="mt-5">
        <div className="mb-2 h-3 w-56 bg-[color:var(--hairline)]" />
        <div className="h-28 rounded-sm border border-[color:var(--hairline)]" />
      </div>
      <div className="mt-7 h-12 w-72 rounded-sm bg-[color:var(--hairline)]" />
    </div>
  )
}

export function EnquirySlot() {
  return (
    <>
      <EnquiryForm />
      <noscript>
        <div className="border border-[color:var(--hairline)] bg-[color:var(--surface)] p-6 sm:p-10">
          <p className="text-body text-[color:var(--fg)]">{ui.form.failTitle}</p>
          <p className="mt-2 measure text-body text-[color:var(--fg-muted)]">
            The enquiry form needs JavaScript. Email us instead and it reaches the same place.
          </p>
          {CONTACT_EMAIL ? (
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="mt-3 inline-block text-body text-[color:var(--accent)] underline underline-offset-4"
            >
              {CONTACT_EMAIL}
            </a>
          ) : null}
        </div>
      </noscript>
    </>
  )
}
