# Bug: footer divider line visibly crosses the brand watermark (bottom-right corner)

## Status
**Fixed.** Applied the "Chosen fix" below: `FooterField.tsx`'s watermark `bottom`
offset raised to `bottom-24` at every breakpoint. Two prior attempts (gradient-fade
divider, `z-10` on the watermark) did not resolve it — see "Why the earlier
attempts didn't work" below — kept here for the record.

## Files involved
- `src/components/common/Footer.tsx` — renders `<FooterField />` then `<Container>`,
  whose last child is the copyright row with a `border-t` divider.
- `src/components/common/FooterField.tsx` — renders the large brand watermark
  (`/brand/favicon.png`), absolutely positioned in the bottom-right of the footer.
- `public/brand/favicon.png` — the watermark image asset itself.

## What's actually happening (root cause)

This is **not** a z-index/stacking-order bug. It's a **transparency** problem:

1. `public/brand/favicon.png` is a 180×180 PNG **with an alpha channel**
   (`hasAlpha: true`, confirmed via `sharp` metadata). It is not a solid square —
   it's a glyph mark with transparent padding around it, rendered up to 300px tall
   in the footer (`FooterField.tsx`'s `h-[190px]` / `sm:h-[240px]` / `4xl:h-[300px]`).
2. `Footer.tsx`'s copyright row divider (`border-t border-[color:var(--hairline)]`)
   is a normal 1px solid line, positioned in-flow, sitting at a fixed vertical point
   that falls **inside** the watermark's bounding box (the watermark is far taller
   than the gap between the divider and the footer's bottom edge).
3. Regardless of paint order, wherever the watermark's pixels are transparent — which
   is most of its bounding box, since the glyph doesn't fill the square — the line
   underneath is fully visible through those gaps. Painting the image "above" the
   line does not hide a line that shows through the image's own negative space.

## Why the earlier attempts didn't work

- **Shrinking the watermark** (rejected by the user, not a diagnosis issue) would
  have worked geometrically (moves the whole bounding box below the divider) but
  changes the mark's visual weight, which the user doesn't want.
- **Gradient-fade divider** (rejected by the user) — same reasoning: it did address
  the geometry (line fades to transparent before it reaches the watermark's corner)
  but was rejected as an approach.
- **`z-10` on the watermark image** — this was based on an incorrect assumption
  that the divider was painting on top due to DOM order. It is not:
  `FooterField`'s wrapper div is `position: absolute` with `z-index: auto`, which
  per the standard CSS stacking-order rules (CSS2.1 Appendix E, level 6) already
  paints *after* the ordinary in-flow, non-positioned content inside `Container`
  (the border div and copyright text are `position: static`, so they're level 3,
  painted *before* level 6). In other words, **the watermark was already stacking
  above the divider line by default**, with or without `z-10`. Adding `z-10` changed
  nothing observable, which matches the user's "still its there" report — it isn't
  that the fix failed to apply, it's that it was never addressing the actual cause.

## What would actually fix it (not implemented — for review)

Any real fix has to stop the two elements from occupying the *same physical space*
at all, since transparency defeats z-order. Options, roughly in order of how much
they change:

1. Move the divider so its vertical position falls entirely below the watermark's
   bounding box (would require either shrinking the watermark or moving the divider
   further down / the watermark further up — some size or position change to one
   of the two is unavoidable if both are to keep their current form).
2. Keep both at current size/position, but knock a masked "notch" out of the
   watermark's bounding box in the exact horizontal band where the divider sits
   (e.g. a `mask-image` gradient on the image that gently dims the mark right where
   the line crosses, so the line "reads" as intentionally passing behind a
   translucent shape rather than looking like a rendering bug).
3. Redesign so the divider and watermark are explicitly composed together (e.g. the
   line drawn as part of the watermark's own SVG/asset, rather than two independent
   elements guaranteed to collide).

No code changes have been made beyond what's described above (all reverted to the
original state). Waiting on direction before touching this again.

## Chosen fix: raise the watermark so its whole box clears the divider

Option 1 above, specifically: move the watermark UP (increase its `bottom` offset),
not shrink it and not move the divider. Full size, same corner, just repositioned
so the divider's fixed y-position no longer falls inside its bounding box at all.

**The numbers**, worked from `Footer.tsx` as it stands today:

Distance from the footer's bottom edge up to the divider line — this is constant
across every breakpoint, because none of the values it's built from change with
screen size in this file:
- `pb-8` (footer bottom padding) = 32px
- copyright row text (`text-small`: 15px font, 1.55 line-height, no responsive
  variant) ≈ 23px line box
- `pt-6` (padding above the copyright row, below the divider) = 24px
- the divider itself = 1px

Total ≈ **80px** from the footer's bottom edge to the divider.

Against that, the watermark's current `bottom` offset is `bottom-4` (16px) at base,
`sm:bottom-6` (24px) from `sm` up — both far short of 80px. That's the actual shape
of the bug: the divider isn't crossing the *whole* watermark, only its lowest
~56–64px band (80px − 16–24px) is inside the overlap zone; the rest of the mark
(the majority of its 190–300px height) already clears the line fine.

**Fix:** raise the `bottom-*` offsets past that 80px line, with a small buffer so
the mark doesn't sit flush against it — `bottom-24` (96px) clears it at every
breakpoint, since the 80px figure itself doesn't change with screen size. Right-edge
offsets (`right-4` / `sm:right-8`) and every size (`h-[190px]` / `sm:h-[240px]` /
`4xl:h-[300px]`) stay exactly as they are — only the vertical offset moves:

```
// FooterField.tsx — Image className
// before: absolute right-4 bottom-4 ... sm:right-8 sm:bottom-6 ...
// after:  absolute right-4 bottom-24 ... sm:right-8 sm:bottom-24 ...
```

Applied to `FooterField.tsx`.
