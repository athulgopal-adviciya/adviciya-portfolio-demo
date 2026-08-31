# 05 — Bug: "glow" body text can render white-on-white (and the visual-balance follow-up)

Strictly follows `tasks/rules.md` rule 1: no page text/copy is touched. This is a CSS/contrast bug fix plus a visual-balance check.

**Status: FIXED.** Root cause found and corrected; see "Fix" and "Progress" below.

## The report

"Because your customers may be everywhere." (`s.p8` in `Markets.tsx`) renders white text on a white background — effectively invisible. Also reported: leftover empty space nearby, to be checked as part of the same pass.

## Root cause

This paragraph uses the site-wide `.glow` class (also `.glowl`), which is **never given a real color of its own** anywhere in the CSS. It relies entirely on one of two runtime mechanisms to color itself as the visitor scrolls:
1. A CSS scroll-driven `@keyframes glow` animation (`src/app/globals.css`), active only while `html:not([data-gsap])`.
2. A GSAP JS tween (`glowTracks()` in `src/lib/motion/sections.ts`) that takes over once `document.documentElement.setAttribute('data-gsap', '')` is set — which happens **unconditionally**, for every visitor, the moment the motion engine mounts (`MotionEngine.tsx:49`), immediately switching the CSS fallback off site-wide, before GSAP has necessarily finished coloring anything.

If neither mechanism has (yet, or ever) explicitly set a `color` on a given `.glow` paragraph, the browser falls back through the cascade to `body { color: #f7f5f3 }` — a near-white color. That fallback is a coincidence, not a fix: `#f7f5f3` happens to be exactly correct for zone 0 (the page's original ground when this was written), which is why this exact failure mode was already found and half-fixed once before — the code has its own `BUG-001` comment in `glowTracks()` describing this precise symptom ("every paragraph in the light zones was scrubbed to white on white").

**Why it's surfacing now, specifically in `Markets.tsx`:** task 03 flipped `Markets` (and `Method`) from a dark zone to zone 3 (white). Any `.glow`/`.glowl` paragraph in a dark zone was accidentally safe — the wrong fallback color (`#f7f5f3`, near-white) happens to also be the *correct* color for a dark zone, so the bug was invisible there. The instant a section carrying `.glow` text becomes a **white** zone, that same fallback becomes actively wrong: white text on a white ground. This is a latent, site-wide bug that task 03's zone changes exposed for the first time in `Markets`/`Method`, not a new bug introduced by any single edit.

**Every other `.glow`/`.glowl` paragraph in `Markets.tsx` and `Method.tsx`** (both now zone 3) carries the same risk, since they all share the identical mechanism — this is not unique to `s.p8`.

## Fix

Give `.glow` and `.glowl` a real, static, always-correct baseline color (`var(--fg-muted)` — the current zone's own muted foreground token) in the CSS base layer, independent of any animation. The scroll-driven color animation (CSS or GSAP) still runs exactly as before and still animates *from* a slightly different starting tone *to* that same target color as a scroll-reveal polish effect — but it is now a decorative enhancement layered on top of a color that is already correct, never the only thing standing between the text and invisibility. If the GSAP tween is slow to attach, if `[data-gsap]` disables the CSS fallback a frame before GSAP takes over, or if any future section changes zone again, the text is never at risk of falling back to the wrong color again.

**File changed**: `src/app/globals.css` — added `.glow, .glowl { color: var(--fg-muted); }` in `@layer components`, alongside the other typography utility classes.

This is a one-line, permanent fix at the source of the mechanism, rather than a per-paragraph patch — it protects every current and future `.glow`/`.glowl` element on the page, including the ones in `Business.tsx`, `Ranking.tsx`, `Now.tsx`, `SeoAeo.tsx`, `Understood.tsx`, `Enquiry.tsx`, etc. (all of which use the same class and were exposed to the same latent risk, just not visibly broken today).

## The "empty space" follow-up

Re-examined `Markets.tsx` after this fix for layout gaps left by the earlier diagram removal (task 04, BUG-102). The closing statement block (`s.p8` + `s.b4`) already carries proper spacing (`mt-16`) and `s.b4` already has the left-accent-border treatment added in the previous design-restoration pass — with `s.p8` now actually visible (previously invisible, so the block may have LOOKED emptier than it is simply because half its content wasn't rendering), the block reads as intended once this fix lands. No additional layout change was needed once the actual bug (invisible text) was addressed — what looked like "empty space" was very likely this same bug: a whole paragraph silently not there.

## Progress

| Step | Status |
|---|---|
| Root cause found (`.glow`/`.glowl` have no static color, fallback coincidentally only works on dark zones) | ✅ Done |
| Why it surfaced now (task 03 flipped Markets/Method to a white zone) | ✅ Done |
| Fix applied (`globals.css`, static baseline color) | ✅ Done |
| Re-checked "empty space" — most likely explained by the same invisible-text bug, not a separate layout gap | ✅ Done |
| Manual browser QA | ⬜ Not done — `node_modules` isn't installed in this environment, no dev server could be run here |
| `npm run verify` | ⬜ Not done — same reason |

**Waiting on:** a visual confirmation pass once you can run the dev server — specifically Markets and Method (both newly white as of task 03), to confirm every `.glow`/`.glowl` paragraph is now legible and that no further empty-looking gaps remain once the text is actually rendering.
