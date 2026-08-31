'use client'

import Image from 'next/image'
import { useState } from 'react'
import { HEADER_NAV } from '@/lib/constants'
import { sections, ui } from '@/content/sections'
import { useActiveSection } from '@/hooks/useActiveSection'
import { Button } from './Button'
import { NavLink } from './NavLink'
import { MobileMenu } from './MobileMenu'
import { cn } from '@/lib/utils'

/**
 * A conventional header (R13): logo left linking to the top, five text links in
 * the middle, one button on the right. Nothing reinvented — a visitor should see
 * where to click in about a second.
 *
 * It follows the ZONE, not the scroll position: as the page lightens, the header's
 * ground, hairline and logo change with it. It does not shrink, hide or re-lay out
 * on scroll — a header that moves is a CLS risk and a distraction.
 */
export function Header() {
  const { activeId, zone } = useActiveSection()
  const [open, setOpen] = useState(false)
  const light = zone >= 2

  return (
    <>
      <header
        className={cn(
          `zone-${zone}`,
          'sticky inset-x-0 top-0 z-50 h-18 border-b lg:h-20 4xl:h-22',
          'border-[color:var(--hairline)] bg-[color:var(--ground)]/92 backdrop-blur-md',
          'transition-colors duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]',
        )}
      >
        <div className="container flex h-full items-center justify-between gap-8">
          <a href="#intro" aria-label={ui.backToTop} className="flex shrink-0 items-center">
            <Image
              src={light ? '/brand/logo-onlight.png' : '/brand/logo-ondark.png'}
              alt="Adviciya"
              width={720}
              height={141}
              priority
              className="h-[26px] w-auto lg:h-[30px] 4xl:h-[34px]"
            />
          </a>

          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex items-center gap-6 3xl:gap-8">
              {HEADER_NAV.map((s) => (
                <li key={s.id}>
                  <NavLink href={`#${s.id}`} label={s.navLabel} active={s.id === activeId} />
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex shrink-0 items-center gap-3">
            <Button href="#enquiry" variant="primary" className="hidden md:inline-flex">
              {sections.s10.cta}
            </Button>

            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? ui.close : ui.menu}
              className="tap relative z-60 flex items-center justify-center lg:hidden"
            >
              <span className="relative block h-4 w-6">
                <span
                  className={cn(
                    'absolute left-0 block h-0.5 w-6 bg-[color:var(--fg)] transition-transform duration-200',
                    open ? 'top-1.5 rotate-45' : 'top-0.5',
                  )}
                />
                <span
                  className={cn(
                    'absolute left-0 block h-0.5 w-6 bg-[color:var(--fg)] transition-transform duration-200',
                    open ? 'top-1.5 -rotate-45' : 'top-3',
                  )}
                />
              </span>
            </button>
          </div>
        </div>
      </header>

      <div id="mobile-menu">
        <MobileMenu open={open} onClose={() => setOpen(false)} activeId={activeId} zone={zone} />
      </div>
    </>
  )
}
