'use client'

import type { ReactNode } from 'react'
import { Chevron } from './Chevron'
import { cn } from '@/lib/utils'

/**
 * Three levels, three shapes, three hover mechanisms (kit/14).
 * Personality: clear · assured · unhurried. It seats; it does not bounce.
 *
 *   primary   solid red        -> C1 restrained lift (-2px + shadow grow)
 *   secondary 1px outline      -> B2 inset ring (0 -> 2px)
 *   link      bare + underline -> A6 underline grows from the centre
 *
 * The primary always uses the deep #961111, which is legible on all four zones —
 * it is the one place a literal colour is correct, because the button must not
 * change identity as the page lightens.
 *
 * Every hover state still APPEARS under reduced motion; only the transition goes.
 */
type Common = {
  children: ReactNode
  className?: string
  variant?: 'primary' | 'secondary' | 'link'
  busy?: boolean
  busyLabel?: string
}
type AsLink = Common & { href: string; onClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void; type?: never; disabled?: never }
type AsButton = Common & { href?: never; onClick?: () => void; type?: 'button' | 'submit'; disabled?: boolean }

const base =
  'group relative inline-flex items-center justify-center gap-2.5 font-text text-label uppercase ' +
  'tap select-none transition-[box-shadow,transform,color,background-color] duration-200 ' +
  'ease-[cubic-bezier(0.4,0,0.2,1)] disabled:pointer-events-none disabled:opacity-50'

export function Button(props: AsLink | AsButton) {
  const { children, className, variant = 'primary', busy = false, busyLabel } = props

  const activeBase = className?.includes('hidden') ? base.replace('inline-flex ', '') : base

  const styles = {
    primary: cn(
      activeBase,
      'h-12 rounded-sm bg-red px-7 text-red-contrast shadow-1',
      'hover:-translate-y-0.5 hover:shadow-2 active:translate-y-0 active:shadow-1',
    ),
    secondary: cn(
      activeBase,
      'h-12 rounded-sm border px-6 border-[color:var(--hairline-strong)] text-[color:var(--fg)]',
      'shadow-[inset_0_0_0_0_var(--accent)] hover:shadow-[inset_0_0_0_2px_var(--accent)]',
    ),
    link: cn(activeBase, 'h-11 px-0 text-[color:var(--fg-muted)] hover:text-[color:var(--fg)]'),
  }[variant]

  const content = (
    <>
      <span className="relative">
        {busy && busyLabel ? busyLabel : children}
        {variant === 'link' ? (
          <>
            <span aria-hidden="true" className="absolute -bottom-1.5 left-0 h-px w-full bg-[color:var(--accent)] opacity-35" />
            <span
              aria-hidden="true"
              className="absolute -bottom-1.5 left-0 h-px w-full origin-center scale-x-0 bg-[color:var(--accent)] transition-transform duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] group-hover:scale-x-100"
            />
          </>
        ) : null}
      </span>
      {variant === 'primary' && !busy ? <Chevron /> : null}
      {busy ? (
        <span aria-hidden="true" className="h-0.5 w-4 animate-pulse bg-current opacity-70 motion-reduce:animate-none" />
      ) : null}
    </>
  )

  if ('href' in props && props.href !== undefined) {
    return (
      <a href={props.href} onClick={props.onClick} className={cn(styles, className)}>
        {content}
      </a>
    )
  }
  const { onClick, type = 'button', disabled } = props as AsButton
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled === true || busy}
      aria-busy={busy || undefined}
      className={cn(styles, className)}
    >
      {content}
    </button>
  )
}
