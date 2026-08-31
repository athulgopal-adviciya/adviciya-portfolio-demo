# 03 — Selective black/white section theming

Strictly follows `tasks/rules.md` rule 1: no page text/copy changes. This is a background-color/theming task only.

**Status: IMPLEMENTED — pending manual browser QA and `npm run verify`.** (See "Progress" at the bottom. `node_modules` isn't installed in this environment, so typecheck/lint/build could not be run here — run `npm install` then `npm run verify` before treating this as done.)

## The problem, as the client described it

The site currently reads as one black half followed by one white half — a single long dark stretch, then a single long light stretch. The client doesn't want that. They want:
- The hero section stays black.
- After that, **selective sections** alternate — white, then black, then white again — rather than one monotonic dark→light sweep.
- The transition between sections must stay **smooth**, not an abrupt hard cut.
- Text/content must stay fully readable in every section regardless of which background it lands on.

## Why this happens today

The site's background is built from a "zone" system: `zone-0`/`zone-1` are dark, `zone-2`/`zone-3` are light, and a component called `ZoneBridge` paints a soft 120px gradient between two adjacent zones. Sections are currently assigned zones 0,0,0,0 → 1,1 → 2,2,2 → 3,3 in page order — i.e. strictly darker-to-lighter, never back again. That monotonic order is what produces the "one dark half, one light half" feeling, even though it's technically graded across three separate gradient bridges.

## Research findings (already done, no code touched)

**The zone system is CSS-variable driven and order-agnostic by design** — this is good news:
- `Section.tsx` just applies a `zone-N` class from whatever `zone` prop it's given; nothing in it assumes zones increase.
- All four zone classes (`.zone-0`..`.zone-3` in `src/app/globals.css`) define `--fg`, `--fg-muted`, `--fg-subtle`, `--hairline`, `--surface`, `--accent` independently. Every section text/border/background reads these CSS variables — none of the 11 sections were found hardcoding a raw hex color that would break if flipped to the opposite zone.
- `Header.tsx` already follows the *active* section's zone dynamically (`const light = zone >= 2`) and swaps the logo (`logo-ondark.png` / `logo-onlight.png`) accordingly — it will correctly follow an alternating pattern with no changes needed.
- `useActiveSection.ts` reads whichever section is on screen and reports its zone directly — also already order-agnostic.

**Two real structural blockers exist and would need code changes to support alternating zones:**
1. `src/lib/constants.ts` (~line 26) has a build-time check that **throws an error** if any section's zone is lower than the one before it — i.e. it actively forbids going back to a darker zone after a lighter one. This exists specifically to enforce "the page must get lighter down the page."
2. `src/lib/motion/sections.ts`, function `zoneBridges()` (~line 1380–1416) — the code that writes `data-zone` on `<html>` as you scroll past each gradient bridge (this drives per-zone motion pacing) — **infers the target zone from the bridge's position** (`const zone = i + 1`), not from what the bridge actually transitions to. It assumes exactly 3 bridges, each stepping the zone forward by exactly one. Alternating zones would silently desync this from the real section on screen.

**One important structural surprise: zone data is NOT single-source.** `SECTIONS` in `constants.ts` only drives the header/nav/scroll-spy — it is *not* what actually colors each section. Several section components hardcode their own visual zone independently:
- `Markets.tsx` — hand-rolled `<section data-zone={1} className="zone-1 ...">` (doesn't even use the shared `<Section>` component)
- `Method.tsx`, `Business.tsx`, `Ranking.tsx`, `Now.tsx` — each pass their own literal `zone={N}` to `<Section>`

Any implementation must update **both** places for every section that changes, or the nav/logo will disagree with the actual background.

Additionally, each section's GSAP motion timeline (`src/lib/motion/sections.ts`) has its own internal `const Z: Zone = N` literal (separate from the visual zone) that controls animation pacing (duration/travel/stagger) — per the project's design philosophy, "zone 0 is cinematic and slow, zone 3 is quick." This must be kept in sync with each section's new visual zone too, or a section's motion pacing will feel mismatched to its own background (e.g. a white section animating with the slow, cinematic zone-0 timing).

**One manual check still needed before implementation:** verify `EnquiryForm.tsx` / `FooterField.tsx` input styling renders correctly if the Enquiry section's zone changes — native form controls can carry browser-default light backgrounds that don't always auto-adapt to a dark zone. (Not a blocker if Enquiry stays on a light zone in the final plan — see below.)

## Recommended section/zone plan

The site's four existing content groupings (already separated by the three existing `ZoneBridge` gradient bridges in `page.tsx`) are thematically sound — reuse them, just flip the shade of two of the four groups instead of introducing new grouping boundaries. This keeps the same 3 transition points (same complexity, no new bridges to design) but turns them from "dark, dark, light" into "black, white, black, white" — smoother to implement, lower risk, and it directly answers the brief (a few sections flip, not everything, not a single half/half split).

| Group | Sections | Today | New |
|---|---|---|---|
| 1 | Intro (hero), Statement, SeoAeo, Understood | zone 0 (black) | **zone 0 — unchanged** (hero stays black, per client) |
| 2 | Markets, Method | zone 1 (dark) | **zone 3 (white)** — flips |
| 3 | Business, Ranking, Now | zone 2 (light) | **zone 0 (black)** — flips back |
| 4 | Questions, Enquiry | zone 3 (white) | **zone 3 — unchanged** (ends light, keeps the enquiry form's contrast exactly as it is today — zero new risk there) |

This uses only the two most extreme zones (0 = near-black `#0B0B0A`, 3 = near-white `#FBFAF8`) for every flip, rather than the in-between shades (zone 1 dark-brown, zone 2 off-white) — so each transition reads as a real, deliberate black↔white change rather than a muddy in-between step, which is what the client is asking for.

Net result while scrolling: **black (hero + opening argument) → white (markets/method) → black (business/ranking/now) → white (questions/enquiry, ending on the form).** Three transitions, same as today, but alternating instead of monotonic.

## Recommended transition style ("smoother," referencing top-tier sites)

Researched approaches used by polished product/marketing sites for section-to-section background flips:
- **Hard cut + vignette** (Apple product pages) — instant, no gradient, relies on generous padding and sometimes a subtle inner shadow at the seam.
- **Gradient bridge** (Stripe, Linear-style transitions, and this site's existing pattern) — a soft blend band between two grounds, no visible seam.
- **Scroll-pinned reveal / cross-fade** (Framer, Linear) — the incoming section's background fades or slides over the outgoing one as you scroll, often via a sticky/pinned scroll trigger.

**Recommendation: keep and extend the site's own `ZoneBridge` gradient-band pattern rather than introducing a new transition mechanism.** It's already a well-built, tested component (120px band + a scroll-scrubbed "extended fade" that stretches the perceived ramp to ~280px), it's the same technique top sites use for this exact kind of flip, and it avoids adding a second animation system to maintain. The only work is: (a) let it paint both directions (light→dark, not just dark→light — it's not directionally limited today, just always called with lightening pairs), (b) place bridges at the 3 group boundaries above, and (c) fix the two structural blockers so it can carry a non-monotonic zone sequence correctly.

## Readability / contrast checklist for implementation

- [ ] Confirm no section hardcodes a color instead of `var(--fg)` / `var(--fg-muted)` / `var(--fg-subtle)` / `var(--surface)` / `var(--accent)` — spot-checked already for all 11 sections, none found, but re-verify the specific 5 sections being flipped (Markets, Method, Business, Ranking, Now) line-by-line during implementation.
- [ ] Re-check `EnquiryForm.tsx` / `FooterField.tsx` input contrast — not required by the recommended plan (Enquiry stays white), but re-verify if the final plan changes.
- [ ] Verify the `MediaPlate`/`Figure` image frames (`border`, `background`) read `var(--hairline)` / `var(--surface)` correctly on both new zones for `art-markets.webp`, `art-method.webp`, `art-rank.webp`, `art-window.webp`, `art-resolved.webp` — especially once these become the realistic photos from `new_img-vid-prompt/prompts.md` (task 02), since a photo with its own strong colors can look different against black vs white in a way a line drawing didn't.
- [ ] Confirm SVG diagrams inside Markets/Method/Business/Ranking/Now use `var(--fg-subtle)` / `var(--accent)` for strokes (not a literal hex) so they stay legible on the new ground.
- [ ] Confirm the video band inside Markets (`VideoBand.tsx`) — its overlay gradient/scrim is tuned for a dark background; check it still reads correctly once Markets becomes a white section.
- [ ] Confirm `Header.tsx`'s light/dark logo swap (`zone >= 2`) still resolves correctly at each new boundary — it should, since it reads the *active* section's zone dynamically, but verify in-browser while scrolling past each flip.
- [ ] Confirm mobile: `MobileMenu.tsx` takes its zone from `Header`, so it should follow automatically — verify visually.
- [ ] Run `npm run verify` (typecheck + lint + image/prose checks) after implementation.
- [ ] Manually scroll the full page in a browser, both directions (down and back up), to confirm every `ZoneBridge` still fires correctly in both `onEnter`/`onLeaveBack` — this is exactly the code path task 2's structural-blocker #2 affects.
- [ ] Check reduced-motion mode (`prefers-reduced-motion`) still shows correct, fully-resolved colors with no stuck mid-gradient state.

## Additional things to watch for (beyond what was asked, surfaced during research)

- The motion-pacing personality ("zone 0 = cinematic and slow, zone 3 = quick") was designed around the page accelerating as it lightens, once, top to bottom. With alternating chunks, that pacing curve now resets twice instead of running once — worth a quick gut-check in-browser that the pacing still feels intentional rather than jarring at each flip, not just correct.
- `src/lib/motion/heroArt.ts` traces the hero's own animated overlay from `art-hero.webp`'s line strands (flagged separately in task 02) — unrelated to this task, but if task 02's realistic hero photo ships before this task, re-verify the hero still opens on zone 0 as expected.
- The footer sits outside the zone system entirely (hardcoded to zone-0-equivalent values, per its own code comment, "because there is no fourth bridge") — confirm this still reads correctly sitting after Enquiry (zone 3) once implemented; it may now be a black footer under a white final section, which could itself want its own small bridge — flag for the client rather than deciding unilaterally.

## Implementation steps

1. ✅ Updated `zone` in `src/lib/constants.ts`'s `SECTIONS` for the 5 sections in groups 2–3 (Markets, Method → 3; Business, Ranking, Now → 0). Added a shared `ZONE_GROUND` hex map so no bridge ever hardcodes a duplicate color.
2. ✅ Replaced the build-time monotonic-order throw with a check that only guarantees the hero (`SECTIONS[0]`) is zone 0; alternating order is no longer forbidden.
3. ✅ Updated each affected section component's own hardcoded `zone`/`data-zone` prop — `Markets.tsx` (hand-rolled `<section>`, not the shared `<Section>`), `Method.tsx`, `Business.tsx`, `Ranking.tsx`, `Now.tsx` — to match the new plan. This was the structural gotcha called out above: `SECTIONS` in `constants.ts` alone would NOT have changed anything visual without this step.
4. ✅ Updated the 3 `ZoneBridge` placements in `src/app/page.tsx` to the new from/to pairs (0→3, 3→0, 0→3), now passed as zone numbers rather than hardcoded hex.
5. ✅ Fixed `zoneBridges()` in `src/lib/motion/sections.ts` — `ZoneBridge` now stamps `data-from-zone`/`data-to-zone` on its own DOM node, and the scroll code reads those directly instead of inferring the zone from the bridge's index. Also generalized the "big flip gets a tighter, earlier ramp" special-case from a hardcoded bridge index to a dark-family/light-family comparison, since all 3 bridges are now full black↔white flips (previously only the middle one was).
6. ✅ Updated the internal `const Z: Zone = N` motion-pacing literal inside `markets`, `method`, `business`, `ranking`, `now` in `src/lib/motion/sections.ts` to match each section's new visual zone, so animation pacing (duration/travel/stagger) still matches the background it's actually sitting on.
7. ✅ Updated stale design-comment language across `src/app/page.tsx`, `src/components/common/ZoneBridge.tsx`, `src/lib/motion/tokens.ts`, `src/app/globals.css`, and `src/components/ui/MotionEngine.tsx` that described the old "page only lightens / accelerates as it lightens" model, so the code's own comments don't contradict what it now does.
8. ⬜ Work through the readability checklist above in a real browser (not done — no dev server available in this pass; see Progress).
9. ⬜ Run `npm run verify` (not done — `node_modules` not installed in this environment).

### Files touched

`src/lib/constants.ts`, `src/components/common/ZoneBridge.tsx`, `src/app/page.tsx`, `src/lib/motion/sections.ts`, `src/lib/motion/tokens.ts`, `src/app/globals.css`, `src/components/sections/Markets.tsx`, `src/components/sections/Method.tsx`, `src/components/sections/Business.tsx`, `src/components/sections/Ranking.tsx`, `src/components/sections/Now.tsx`, `src/components/ui/MotionEngine.tsx`.

No page copy in `src/content/sections.ts` was touched — rule 1 held throughout.

## Progress

| Step | Status |
|---|---|
| Research (zone system, blockers, per-section color audit) | ✅ Done |
| Section/zone plan chosen | ✅ Done (see table above) |
| Transition style chosen | ✅ Done (extend existing `ZoneBridge`) |
| Readability checklist drafted | ✅ Done |
| Code implementation | ✅ Done (12 files, see above) |
| Manual browser QA (scroll both directions, reduced-motion, mobile) | ⬜ Not done — `node_modules` isn't installed in this environment, so no dev server could be run here |
| `npm run verify` | ⬜ Not done — same reason; run `npm install && npm run verify` first |
| Client sign-off on footer-after-white-section question | ⬜ Not started — flagged above, needs a decision |

**Waiting on:** `npm install`, then `npm run dev` for a visual scroll-through against the readability checklist above, then `npm run verify`. If anything in the checklist fails, it's isolated to the 5 files with the actual `zone={N}` props (`Markets.tsx`, `Method.tsx`, `Business.tsx`, `Ranking.tsx`, `Now.tsx`) plus the 3 `ZoneBridge` calls in `page.tsx` — the rest is comments/infrastructure.
