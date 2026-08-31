'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { sections, ui } from '@/content/sections'
import { CONTACT_EMAIL } from '@/lib/constants'
import { Button } from '@/components/common/Button'
import { Chevron } from '@/components/common/Chevron'
import { cn } from '@/lib/utils'

/**
 * THE ENQUIRY FORM (PRD F4–F6).
 *
 * One rule governs everything here: it must NEVER report success unless the enquiry
 * was actually delivered. Success is set only from a 2xx whose body confirms
 * `delivered: true`. Every other outcome — network throw, unconfigured endpoint,
 * downstream error — lands in the error state, which says plainly that nothing was
 * delivered and offers a working fallback.
 *
 * Nothing inside this form animates. A moving form is a form people distrust.
 */
const f = ui.form

const schema = z.object({
  name: z.string().trim().min(1, f.errors.name),
  company: z.string().trim().optional(),
  email: z.string().trim().email(f.errors.email),
  market: z.string().min(1, f.errors.market),
  intent: z.string().trim().min(1, f.errors.intent),
  website: z.string().max(0).optional(),
})
type Values = z.infer<typeof schema>
type Status = 'idle' | 'sending' | 'sent' | 'failed'

function EnquiryForm() {
  const [status, setStatus] = useState<Status>('idle')
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(schema), mode: 'onBlur' })

  async function onSubmit(values: Values) {
    setStatus('sending')
    try {
      const res = await fetch('/api/enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      })
      const body = (await res.json().catch(() => null)) as { delivered?: boolean } | null
      // only a server-confirmed delivery counts
      if (res.ok && body?.delivered === true) {
        setStatus('sent')
        reset()
      } else {
        setStatus('failed')
      }
    } catch {
      setStatus('failed')
    }
  }

  // The only animation permitted near this form, and it is opacity only. These panels
  // REPLACE the form rather than living inside it, and a hard swap of a 500px block reads
  // as a page navigation — the moment a user is most likely to think something went wrong.
  // Never celebratory: nothing here may move or scale, because success is only ever
  // reported on a server-confirmed delivery.
  if (status === 'sent') {
    return (
      <div
        role="status"
        className="animate-[fadeIn_0.24s_ease-out_both] border border-[color:var(--hairline)] bg-[color:var(--surface)] p-8 sm:p-10"
      >
        <p className="flex items-center gap-3 text-h3 text-[color:var(--fg)]">
          <Chevron className="text-[color:var(--accent)]" />
          {f.successTitle}
        </p>
        <p className="mt-4 measure text-body text-[color:var(--fg-muted)]">{f.successBody}</p>
      </div>
    )
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="border border-[color:var(--hairline)] bg-[color:var(--surface)] p-6 shadow-2 sm:p-10"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="name" label={f.name} error={errors.name?.message}>
          <input id="name" autoComplete="name" aria-invalid={!!errors.name}
            aria-describedby={errors.name ? 'name-error' : undefined}
            {...register('name')} className={inputCls(!!errors.name)} />
        </Field>

        <Field id="company" label={f.company}>
          <input id="company" autoComplete="organization" {...register('company')} className={inputCls(false)} />
        </Field>

        <Field id="email" label={f.email} error={errors.email?.message}>
          <input id="email" type="email" inputMode="email" autoComplete="email"
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? 'email-error' : undefined}
            {...register('email')} className={inputCls(!!errors.email)} />
        </Field>

        <Field id="market" label={f.market} error={errors.market?.message}>
          <select id="market" defaultValue="" aria-invalid={!!errors.market}
            aria-describedby={errors.market ? 'market-error' : undefined}
            {...register('market')} className={inputCls(!!errors.market)}>
            <option value="" disabled />
            {f.markets.map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
        </Field>

        <div className="sm:col-span-2">
          <Field id="intent" label={f.intent} error={errors.intent?.message}>
            <textarea id="intent" rows={4} aria-invalid={!!errors.intent}
              aria-describedby={errors.intent ? 'intent-error' : undefined}
              {...register('intent')} className={cn(inputCls(!!errors.intent), 'resize-y')} />
          </Field>
        </div>
      </div>

      {/* honeypot — hidden from people, offered to bots, rejected server-side */}
      <div aria-hidden="true" className="sr-only">
        <label htmlFor="website">Website</label>
        <input id="website" tabIndex={-1} autoComplete="off" {...register('website')} />
      </div>

      {status === 'failed' ? (
        <div role="alert" className="animate-[fadeIn_0.2s_ease-out_both] mt-6 flex gap-3 border-l-2 border-[color:var(--color-error)] bg-[color:var(--ground)] p-5">
          <Chevron className="mt-[0.45em] shrink-0 text-[color:var(--color-error)]" />
          <div>
            <p className="text-body font-medium text-[color:var(--fg)]">{f.failTitle}</p>
            <p className="mt-1 measure text-body text-[color:var(--fg-muted)]">{f.failBody}</p>
            {CONTACT_EMAIL ? (
              <a href={`mailto:${CONTACT_EMAIL}`} className="mt-2 inline-block text-body text-[color:var(--accent)] underline underline-offset-4">
                {CONTACT_EMAIL}
              </a>
            ) : null}
          </div>
        </div>
      ) : null}

      <div className="mt-7 flex flex-wrap items-center gap-4">
        <Button type="submit" variant="primary" busy={status === 'sending'} busyLabel={f.sending}>
          {sections.s10.cta}
        </Button>
        {/* Privacy / consent notice slot — intentionally empty pending client text
            (PRD open question Q6; PDPL and GDPR make it likely required here). */}
      </div>
    </form>
  )
}

function inputCls(invalid: boolean) {
  return cn(
    'w-full rounded-sm border bg-[color:var(--ground)] px-4 py-3 text-body text-[color:var(--fg)]',
    'transition-[border-color,box-shadow] duration-150 focus:outline-none',
    'focus:border-[color:var(--accent)] focus:shadow-[0_0_0_3px_rgba(150,17,17,0.15)]',
    invalid ? 'border-[color:var(--color-error)]' : 'border-[color:var(--hairline)]',
  )
}

function Field({
  id, label, error, children,
}: { id: string; label: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-label uppercase text-[color:var(--fg-subtle)]">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="mt-2 flex items-center gap-2 text-small text-[color:var(--color-error)]">
          <Chevron className="text-[color:var(--color-error)]" />
          {error}
        </p>
      ) : null}
    </div>
  )
}

export default EnquiryForm
