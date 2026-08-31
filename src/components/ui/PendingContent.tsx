import type { ReactNode } from 'react'
import { ui } from '@/content/sections'

/**
 * The three items still owed by the client (PRD §6, open question Q5): the blank
 * service name, the two bracketed placeholders, and the sentence that appears to be
 * missing a negation.
 *
 * The copy renders VERBATIM. This only flags it — it never guesses, corrects or
 * fills a blank. When the final wording arrives, remove the wrapper, not the words.
 *
 * The accessible note is NOT injected inside the sentence: a parenthetical dropped
 * mid-clause interrupts the reading for screen-reader users, and it also breaks the
 * sentence apart for the content-integrity gate. Put `<PendingNote />` after the
 * containing paragraph instead.
 */
export function PendingContent({ children }: { children: ReactNode }) {
  return (
    <span className="pending" title={ui.pendingLabel}>
      {children}
    </span>
  )
}

/** The screen-reader note, placed after the sentence it refers to. */
export function PendingNote() {
  return <span className="sr-only"> ({ui.pendingLabel})</span>
}
