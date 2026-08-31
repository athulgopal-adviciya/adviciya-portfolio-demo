# 08 — Footer watermark cropping/opacity fix, and the real reason Questions' scroll effect looked unfinished

Strictly follows `tasks/rules.md` rule 1: no page text/copy touched.

**Status: FIXED.** See "Progress" at the bottom.

## 1) Footer brand-mark watermark — too strong, and partially cropped

**Report**: opacity too strong, and the logo "not fully visible."

**Root cause**: the watermark (`FooterField.tsx`) was positioned with negative offsets (`-right-10 -bottom-16` up to `-right-14 -bottom-20` at larger breakpoints) to bleed off the footer's corner. The footer itself (`Footer.tsx`) has `overflow-hidden`, so that negative offset pushed part of the mark's actual shape outside the visible, clipped area — a real chunk of the icon was being cut off by the container edge, not just faded at the edge. Combined with 90% opacity, it read as both too strong AND incomplete at the same time.

**Fix**: pulled the watermark fully inside the footer's bounds (`right-4 bottom-4`, positive offsets, no more overflow into the clipped region) and reduced opacity from 90% to 45%. The whole shape now renders, at a quieter presence.

## 2) Questions section — "the scroll thing I asked for isn't done"

This turned out to be a real, fair complaint: task 06 added the "dot arrives into the circle" animation, but it only animated the **inner dot/fill** — the **ring itself** was never animated at all, just always present from first paint. Since three of Questions' four rows are the `empty` state (a dashed ring with **no dot inside at all**, by design — "nothing ever arrives there" is the point), those three rows had *nothing* animating on scroll. Only the fourth, filled row ever visibly did anything. From the visitor's side, that reads as "the effect wasn't applied to this section" even though the one dot that did have it was working correctly — three-quarters of the section looked untouched.

**Fix**: `slot()` in `lib/motion/sections.ts` now animates the ring (`.slot-mark`) itself on every row's own scroll trigger — a quick pop-in, one row at a time as the reader scrolls down, for **all four** rows including the three `empty` ones. For `open` (Business), the separate inner dot still follows shortly after, arriving into the ring that just appeared. For `taken` (Questions' last row), the ring *is* the filled dot (one element, not two — see `Slot.tsx`), so it only gets the one pop, not a second overlapping animation on the same node (an earlier version of this fix animated it twice, which would have caused a visible stutter — caught and corrected before shipping).

## Files touched

`src/components/common/FooterField.tsx`, `src/lib/motion/sections.ts`.

## Progress

| Item | Status |
|---|---|
| Footer watermark opacity reduced | ✅ Done |
| Footer watermark no longer cropped by the footer's own overflow | ✅ Done |
| Questions' ring now animates on all four rows, not just the last | ✅ Done |
| Business's ring + dot still animate correctly (double-check after the shared `slot()` change) | ✅ Done — verified `taken` isn't double-animated |
| Manual browser QA | ⬜ Not done — `node_modules` isn't installed in this environment |
| `npm run verify` | ⬜ Not done — same reason |

**Waiting on:** a visual check on a fresh full reload — the footer mark should now sit entirely inside the footer, at a quieter opacity, and all four Questions rows (not just the filled one) should visibly pop in one at a time as you scroll down that section.
