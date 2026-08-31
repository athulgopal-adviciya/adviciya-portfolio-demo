import { cn } from '@/lib/utils'

/**
 * The answer slot — a plain circular indicator, not a control. §06 uses `open` (a
 * reachable outline), §09 uses `empty` (dashed, and nothing ever arrives) and `taken`
 * (filled — someone else got it). The three states share their geometry exactly; only
 * the border and the fill differ, and that pairing is what makes §09 land as the
 * mirror of §06.
 *
 * BUG-103/BUG-105 (tasks/04-decorative-vector-ui-bugs.md) — `open` used to be a
 * bordered SQUARE with a chevron mark inside it, which is a near-exact visual match
 * for a common accordion/expand-row control: reasonable to expect it does something
 * on click, and it did nothing. A plain circle carries the same open/empty/filled
 * meaning without borrowing the shape language of a real interactive control:
 *
 *   open   2px solid accent RING, always present, with a small accent DOT that
 *          travels into it as the row scrolls into view — "a place, and something
 *          arriving to it", not "will" (the ring never fills solid)
 *   empty  1px dashed hairline ring, nothing inside, nothing ever arrives (task 06:
 *          the ring itself is the whole point here — a dot arriving would contradict it)
 *   taken  solid filled accent circle — occupied, by someone; see `slot()` in
 *          lib/motion/sections.ts for the same "arrives, then a quiet pulse" motion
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
      <span
        className={cn(
          'slot-mark',
          state === 'open' && 'slot-open',
          state === 'empty' && 'slot-empty',
          state === 'taken' && 'slot-taken',
        )}
      >
        {state === 'open' ? <span className="slot-dot" /> : null}
      </span>
    </div>
  )
}
