import Image from 'next/image'

/**
 * THE FOOTER FIELD.
 *
 * BUG-107 (tasks/04-decorative-vector-ui-bugs.md) — this used to be a field of 44
 * procedurally-generated random line strokes plus five converging curve paths and an
 * outlined box: the single largest instance, by count, of the "meaningless line vector"
 * pattern flagged across the page. Floating behind the logo and nav at low opacity, it
 * communicated nothing to a visitor and just read as noise.
 *
 * Second pass — a first fix swapped that field for a bare radial glow, which solved the
 * confusing-lines problem but traded it for a footer that felt empty. This keeps the glow
 * for warmth and adds the site's own brand mark (`favicon.png`, the standalone red/black
 * icon with no wordmark) as a real, visible watermark. It is real brand geometry — solid
 * shapes, not lines — so it reads as intentional presence rather than either noise or a
 * blank corner, and it can never be mistaken for a diagram or a control.
 *
 * Third pass (task 06) — the first version sat at 7% opacity, which read as barely-there
 * to invisible rather than as the mark it is. Brought up to near-full opacity with its
 * own soft red glow, so it actually reads the way the brand mark is meant to.
 *
 * Fourth pass (task 08) — 90% opacity was too strong once actually visible, and negative
 * `-right`/`-bottom` offsets were pushing part of the mark outside the footer's own
 * `overflow-hidden` bounds (Footer.tsx), cropping it rather than framing it. Toned down
 * and pulled fully inside the visible area — the whole shape now reads, at a quieter level.
 */
export function FooterField() {
  return (
    <div
      aria-hidden="true"
      data-footer-field
      // No `opacity-0` here: hiding it unconditionally would leave it invisible for
      // reduced-motion and no-JS visitors. globals.css hides it only under
      // html[data-motion="ready"], so without JS it simply renders, fully visible.
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={{
        background:
          'radial-gradient(65% 60% at 88% 100%, color-mix(in srgb, var(--accent) 22%, transparent), transparent 72%)',
      }}
    >
      {/* `bottom-24` (96px) — see bug/footer-watermark-line-overlap.md. Footer.tsx's
          copyright-row divider sits ~80px above the footer's bottom edge (32px pb-8 +
          ~23px of text-small's line box + 24px pt-6 + the 1px line itself), a figure
          that doesn't change with breakpoint. The mark's old `bottom-4`/`sm:bottom-6`
          offsets (16-24px) fell well short of that, so its lowest ~56-64px sat inside
          the divider's row and the line showed straight through the mark's transparent
          PNG padding there — z-index cannot fix that, since it's not a stacking issue.
          96px clears the 80px line at every breakpoint with a small buffer. */}
      <Image
        src="/brand/favicon.png"
        alt=""
        width={512}
        height={512}
        className="absolute right-4 bottom-24 h-[190px] w-[190px] opacity-45 drop-shadow-[0_0_50px_rgba(228,35,28,0.3)] sm:right-8 sm:bottom-24 sm:h-[240px] sm:w-[240px] 4xl:h-[300px] 4xl:w-[300px]"
      />
    </div>
  )
}
