'use client'

import { useEffect, useRef } from 'react'
import { SECTIONS } from '@/lib/constants'
import type { Zone } from '@/lib/constants'
import { sections, ui } from '@/content/sections'
import { Chevron } from './Chevron'
import { Button } from './Button'
import { cn } from '@/lib/utils'

/**
 * A plain, full-height menu panel — all ten sections as text links, the CTA pinned
 * at the bottom. Nothing reinvented (R13).
 *
 * Focus-trapped, Escape closes, focus returns to the trigger, body scroll locked
 * with overflow + overscroll-behavior (NOT position:fixed, which loses the scroll
 * position). Rows are >=56px (R10).
 */
export function MobileMenu({
  open,
  onClose,
  activeId,
  zone,
}: {
  open: boolean
  onClose: () => void
  activeId: string
  zone: Zone
}) {
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const prevOverflow = document.body.style.overflow
    const prevOverscroll = document.body.style.overscrollBehavior
    document.body.style.overflow = 'hidden'
    document.body.style.overscrollBehavior = 'contain'

    const focusables = () =>
      Array.from(panelRef.current?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])') ?? [])
    focusables()[0]?.focus()

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); onClose(); return }
      if (e.key !== 'Tab') return
      const els = focusables()
      const first = els[0]
      const last = els[els.length - 1]
      if (!first || !last) return
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
    }

    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
      document.body.style.overscrollBehavior = prevOverscroll
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-modal="true"
      aria-label={ui.sections}
      className={cn(`zone-${zone}`, 'fixed inset-0 z-60 flex flex-col bg-[color:var(--ground)] lg:hidden')}
    >
      <div className="h-18 shrink-0" />
      <ul className="container flex-1 overflow-y-auto overscroll-contain">
        {SECTIONS.map((s) => {
          const active = s.id === activeId
          return (
            <li key={s.id} className="border-b border-[color:var(--hairline)]">
              <a
                href={`#${s.id}`}
                aria-current={active ? 'true' : undefined}
                onClick={onClose}
                className={cn(
                  'flex min-h-[56px] items-center justify-between gap-4 py-3 text-h3',
                  active ? 'text-[color:var(--accent)]' : 'text-[color:var(--fg)]',
                )}
              >
                {s.navLabel}
                <Chevron className={active ? 'text-[color:var(--accent)]' : 'text-[color:var(--fg-subtle)]'} />
              </a>
            </li>
          )
        })}
      </ul>
      <div className="container shrink-0 pt-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
        <Button href="#enquiry" variant="primary" className="w-full" onClick={onClose}>
          {sections.s10.cta}
        </Button>
      </div>
    </div>
  )
}
