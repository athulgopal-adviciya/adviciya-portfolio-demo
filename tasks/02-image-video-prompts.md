# 02 — Image/video generation prompts

Strictly follows `tasks/rules.md` rule 1: nothing in `src/content/sections.ts` (or any other page text) is touched by this task. This is a visuals-only task.

## Problem

Every image on the site today (`public/images/art-*.webp`) is an abstract line drawing — thin strokes, dashed rows, empty rectangles on a flat ground. To a real visitor this reads as clutter with no obvious subject, not as a meaningful graphic. It's a bad first impression.

## What was made

`new_img-vid-prompt/prompts.md` — a single prompt file (per instruction: one file, nothing extra in that folder) with one entry per image/video currently on the site. Each entry has:
- the file it replaces and where it's used
- an **upload** reference (the brand logo, dark or light variant, for palette/mood grounding — not to be baked into the image)
- **type** (image or video)
- the exact **aspect ratio** the page already expects at that spot (read straight out of the component that renders it)
- the underlying idea the current line drawing expresses (pulled verbatim from `alts` in `src/content/sections.ts` — nothing invented)
- a detailed, realistic-photography style prompt built from that idea — simple, one clear subject, 4K, photoreal, matched to the site's zone colors and brand red accent, explicitly avoiding abstract diagrams, charts, or busy compositions

## Important technical note surfaced during this task

The hero image (`art-hero.webp`) isn't purely decorative — `src/lib/motion/heroArt.ts` stores pixel coordinates traced *from the line strands in the current artwork itself* (via `npm run trace-art`), and the hero's animated light-travel overlay runs along those traced coordinates. A realistic photo has no line strands to trace, so replacing that one file will require redesigning or removing that overlay animation as a follow-up — it can't just be swapped in like the others. This is flagged in `new_img-vid-prompt/prompts.md` under item 1 and is not itself a code change.

Every other image is a straightforward file swap: per the project's own design note in `src/components/ui/MediaPlate.tsx` (PRD E17), "a plate is a fixed ratio plus a declared focal point — replacing the file at `src` is the entire swap procedure."

## Next step (not part of this task)

Generate the actual images/video from these prompts and drop them in at the existing `public/images/...` and `public/video/...` paths at the matching filenames/aspect ratios — no component code needs to change for that swap, except the hero overlay noted above.

## Revision — updated for task 03 (selective black/white theming)

Task 03 flipped 5 sections' backgrounds (Markets and Method: dark → white; Business, Ranking and Now: light → black). Since each prompt's color grade is written to match the zone its image sits in, `new_img-vid-prompt/prompts.md` has been updated to match:

- **Items 4, 5, 6** (`art-markets.webp` / Business, `art-method.webp` / Method, `art-window.webp` / Now) — palette, upload reference, and prompt text rewritten for their new zone (light→dark or dark→light, matching each section's flip).
- **Item 2** (`art-rank.webp` / SeoAeo + Ranking) — both consumers are now dark (previously one was dark, one was light, and the original prompt's dark palette was already mismatched with Ranking's old light zone); the flip actually resolves that inconsistency, so only the description was updated, not the prompt itself.
- **Item 7** (`art-resolved.webp` / Enquiry + Ranking) — this is the one case task 03 makes genuinely harder: Enquiry stayed white but Ranking is now black, so the same photo now has to sit on opposite grounds. Flagged directly in the prompt file with two options (keep one light photo and treat it as a deliberate bright accent in Ranking's dark section, or generate a second dark-toned variant and adjust `Ranking.tsx`'s `src` for that one placement) — not decided unilaterally, since it's a real design call.
- **Items 8/9** (poster + video inside Markets) — no palette change needed. `VideoBand` is a full-bleed, opaque band with its own scrim, not a bordered plate on the page ground, so a dark cinematic video sitting inside a now-white Markets section is a deliberate contrast moment, not a mismatch — noted in the file rather than changed.
- **Items 1, 3** (hero, crawl) — unaffected; their sections didn't change zone.
