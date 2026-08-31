import { cn } from '@/lib/utils'

/**
 * The answer slot. §06 uses `open` (a reachable outline), §09 uses `empty` (dashed,
 * and nothing ever arrives) and `taken` (filled — someone else got it). The three
 * states share their geometry exactly; only the border and the fill differ, and that
 * pairing is what makes §09 land as the mirror of §06.
 *
 * BUG-002 D1/D2 — every state used to carry a word: "your brand" / "your expertise" /
 * "your content" in §06, and "no answer" / "someone else" in §09. None of them is in
 * the content sheet, and the §06 three were shortened paraphrases of the sheet lines
 * printed in the very same row. They are gone, and the states now read on their own:
 *
 *   open   2px solid accent, and an accent caret inside pointing IN — a place set
 *   empty  1px dashed hairline, and nothing at all inside it
 *   taken  filled accent, and a solid block inside — occupied, by someone
 *
 * Removing the label also closed a latent white-on-white defect: `taken` set its label
 * `text-white`, which sat on zone 3's near-white ground for as long as its crimson fill
 * had not yet drawn. See bugs/BUG-001 for the same class of failure in body copy.
 *
 * The slot is decorative — the sentence beside it carries the meaning — so the whole
 * thing is aria-hidden rather than given an invented accessible name.
 */
export function Slot({
  state,
  className,
}: {
  state: 'open' | 'empty' | 'taken'
  className?: string
}) {
  return (
    <div className={cn('slot', className)} aria-hidden="true">
      {state === 'taken' ? (
        <span className="slot-fill draw-x" />
      ) : (
        <span
          className={cn('slot-border draw-x', state === 'open' ? 'slot-open' : 'slot-empty')}
        />
      )}

      {/* the mark inside — present for `open` and `taken`, absent for `empty`, because
          an empty slot's whole job is to hold nothing */}
      {state === 'open' ? (
        <svg width="16" height="10" viewBox="0 0 16 10" fill="none" className="slot-mark">
          <path d="M1 1 L8 8 L15 1" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" />
        </svg>
      ) : null}
      {state === 'taken' ? <span className="slot-mark slot-taken-mark" /> : null}
    </div>
  )
}
