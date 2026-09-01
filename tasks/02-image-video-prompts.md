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

## Revision — re-verified against current code (task 10)

A lot of visual work happened between the task 03 zone flip and now (task 04's decorative-element cleanup, task 06/08's Slot and footer redesign), none of which touches any section's `zone` prop — but rather than assume that, every section's actual current zone was re-checked directly against the live component files (`grep 'zone={' src/components/sections/*.tsx`). Confirmed: all 11 sections still match exactly what `prompts.md` already documents — no drift, no stale palette references. One small cleanup made regardless: item 2's prompt mentioned a `#1A1817` (zone-1) tabletop gradient left over from before both its consumers became zone 0 — simplified to a single correct `#0B0B0A`.

Also added to the shared style baseline: the site has since established its own real visual language for accent glows (the footer's brand-mark watermark, the Slot indicators' halo/pulse) — the prompt file now notes that a generated photo's "small brand-red accent" should carry a soft glow consistent with that, rather than being a flat, unrelated red dot. Applied that to every image entry AND item 9 (the brand film video), which was initially missed on the first pass — its accent line now specifies the same soft-glow treatment instead of a flat mark. Item 8 (the poster) needs no separate update since it's extracted directly from item 9's footage, not generated on its own.

## Revision — video prompt (item 9) checked separately against video-specific research (task 16)

Task 15's fixes were researched from image-generation guidance and only partly applicable to item 9, the one video entry — a still-image negative prompt doesn't cover motion artifacts. Searched separately for AI video prompt practices and applied what's specific to video:
- **Frame rate and loop-matching stated explicitly** (24fps; the last frame must match the first frame's lighting/camera position/pose closely enough to cut invisibly) — previously only "seamlessly loopable" was asserted with no concrete instruction for how.
- **One fixed lens and lighting style locked across the whole clip**, even though it moves through several different real-world settings — research on multi-shot AI video consistency treats this as the main defence against a clip reading as disconnected fragments rather than one sequence.
- **A second, video-specific negative prompt block**, separate from the shared image one: morphing, flickering, boiling texture, jittery motion, inconsistent lighting between shots, visible loop seam — none of which a static-image negative prompt addresses.

On the "add a skill" request: there is no skill available in this environment for image/video prompt engineering, and no tool available to install or download a new one — skills here are pre-configured, not something addable mid-session. Used direct web research (`WebSearch`) instead, as directed.

Searched for current best practices on writing photorealistic AI image/video prompts rather than relying on assumption. Applied two concrete changes across every entry in `prompts.md`:
- **A shared negative prompt block**, added once near the top, covering the failure modes AI image models hit most often — malformed/extra-finger hands, warped or asymmetrical faces, plastic/over-smoothed skin, and (specific to this file) garbled text, watermarks, and UI elements, reinforcing the no-UI rule at the negative-prompt level too, not just the positive description.
- **Specific camera/lens/film-grain language** in place of the generic "photoreal 4K" every prompt previously ended on — a named lens (e.g. 85mm f/1.4, 35mm anamorphic, 24mm wide), resolution, natural film grain, and HDR dynamic range, which the research consistently flagged as what actually pushes a generation toward looking like a real photograph instead of the smoothed-over "AI look."
- Item 9 (the one entry with a real person's hands in frame) also got explicit hand-anatomy and skin-texture language, since hands are the single most common photoreal-AI failure point.

## Revision — grounded the hero/resolved/video people in Adviciya's actual markets (task 21)

The generated hero image showed a person and mood that didn't fit, and the fix I made first was wrong: I made the business owner's ethnicity/setting deliberately generic ("could be anywhere, unspecified"), which is exactly why it didn't land — a vague, placeless brief gives a generator nothing real to work from, so it falls back on its own defaults. What the prompt should have done from the start was use the project's own facts: `Intro.tsx`'s own example question, sitting right beside where this image goes, is *"What's the best digital marketing agency in Saudi Arabia?"* (`sections.ts` s01.queries[0]), and the enquiry form's market list puts Saudi Arabia and the UAE first (`ui.form.markets`). Adviciya's primary market is the Gulf region, stated in its own copy, not a placeless "anywhere."

Rewrote items 1 and 7 to explicitly set the business owner in Saudi Arabia/the UAE, and item 9 (the video, which sits in the Markets section specifically about global reach) to move through Adviciya's actual stated markets — Saudi Arabia, UAE, UK, US — instead of vague "different cities." Also dropped "a little uncertain"/similarly downbeat mood language from item 1, which was reading as a sad, withdrawn figure rather than the quiet, composed confidence intended.

## Revision — trimmed the Blade Runner effects down to one per shot (task 20)

Flagged, fairly: task 19's first pass at "Blade Runner" stacked several atmospheric effects into most entries at once — haze *and* a wet reflective surface *and* deep shadow *and* volumetric light, sometimes on a plain product shot of two phones on a table. Piled together like that it reads as a fog machine on a photoshoot, not a real photograph — the opposite of what "Blade Runner-grade" should mean.

**Rule now stated explicitly at the top of the style baseline**: one hard, single-source light plus at most one extra atmospheric touch, only where the scene genuinely calls for it (a haze that makes a real light beam visible; nothing added to a tabletop product shot that has no logical source of haze or water). Trimmed every entry accordingly — items 2 and 4 (product shots) lost the haze/wet-surface additions entirely and are back to a clean single hard light; items 1, 3, 6, 7, 9 kept exactly one atmospheric touch each instead of two or three stacked together.

## Revision — reverted the context additions, added Blade Runner cinematography (task 19)

Two changes:
1. **Reverted `prompts.md` back to its leaner state** — removed the "About the website" section, the per-item "Section role"/"Background" lines, and the "reframing elsewhere" checklist added in task 18. Back to just what each entry needs: Replaces, Used in, Upload, Prompt, Note.
2. **Added Blade Runner-style cinematography** to every prompt — volumetric light shafts through haze, wet/reflective surfaces, deep chiaroscuro shadow, dramatic single-source contrast. Deliberately borrowed the *cinematography* only, not Blade Runner's teal-and-orange/neon color grading — Adviciya's palette stays near-black or near-white with brand red as the only accent, so the shared style baseline and negative prompt both now explicitly rule out teal/cyan/magenta casts, keeping the moodier lighting from pulling the images off-brand.

## Revision — added website/section context for external reframing (task 18)

The user plans to upload `prompts.md` to ChatGPT to get the wording reframed/improved, so it needed to stand on its own without the surrounding codebase for context. Added:
- An "About the website and the goal of this file" section up top — what Adviciya/AEO is, what the page argues, why every image is being replaced, and the black/white alternating background system, in plain terms.
- A **Section role** line on every one of the 9 entries — what that part of the page is actually arguing at that point in the scroll (pulled from the real copy in `src/content/sections.ts`), plus a plain **Background: black/white** line instead of the zone-number jargon.
- A closing "If you're reframing these prompts elsewhere" section listing the constraints that must survive a rewrite (no fake UI, no staged/theatrical scenes, fixed aspect ratios, upload-as-separate-action, the negative prompt, background matching) versus what's fair game to improve (wording, camera choices, composition specifics) — so an external pass doesn't accidentally undo problems already found and fixed in this file's own history.

## Revision — hero concept dropped the staged pedestal entirely (task 17)

Flagged: the spotlight/pedestal concept from the previous revision read as staged and theatrical ("a circus") once actually sketched out — a raised podium with nine converging spotlights is a bigger, more artificial production than the site's own restrained, understated tone calls for, regardless of how "premium" it was meant to look.

**Redesigned around a real person instead of a staged object.** Item 1 is now a candid portrait of a real small-business owner, alone in their own workspace at closing time, looking toward one softly-lit doorway — no props, no rig, no symbolic object standing in for "the answer." The absence/gap idea is carried entirely by the person's posture and where they're looking, not by a constructed scene. Item 7 mirrors it directly: same person, same room, daylight, resolved posture, no longer looking away.

Sketched both as a low-fi composition reference via the `design` skill before finalizing the prompt text, so the layout could be checked before committing to full prompt wording — published as a design canvas to the user's account (the first sketch hit an org-switching display issue on the user's end when they opened it, unrelated to the publish itself; a second, revised sketch matching this new concept was republished to the same link once the concept changed).

## Revision — hero concept redesigned again: the "no UI" fix had swung too far (task 14)

Flagged, correctly: removing the rendered chat interface (task 12) had replaced it with a person's hands resting on a dark keyboard at night with one deliberately empty, dim area in frame — technically compliant with the no-UI rule, but the result read as moody, isolated, and communicated nothing specific. A hero image needs to actually carry the concept (`alts.hero`: "an answer assembling from many sources, with your brand's row drawn and empty"), not just avoid the one thing it isn't allowed to be.

**New concept for item 1**: a real, photographable physical scene with the same structure as the original idea — roughly nine warm spotlights, from real fixtures, converging confidently onto a raised pedestal, plus one additional beam that stops short and leaves one spot on that pedestal visibly unlit. This is literal (a viewer can read "many things arriving, one gap" without any caption), entirely photoreal (real light beams, not vector lines — still respects the "not an abstract diagram" rule from the original style baseline), still contains zero rendered UI, and reads as confident/premium rather than empty or sad.

**Item 7 updated to match**: it's written as the explicit "resolved" companion to the hero image, so it needed rewriting in lockstep — same pedestal, same spotlights, but now every beam lands and the gap is gone, in daylight instead of night. Keeping these two visually paired is what makes the hero/resolved relationship (`alts.resolved`: "the completed path") actually legible across the two images.

## Revision — the upload reference isn't prompt text (task 13)

Every entry had "Upload reference: `public/brand/logo-ondark.png`" folded directly into the `> Prompt` blockquote. That's wrong: a file path is meaningless as text inside a prompt — a generator can't read a local path out of a sentence, it needs the file actually attached through its own UI. Uploading it is a separate action the operator takes before running the prompt, not a line to type into it. Moved to its own **Upload as reference** line above each prompt, out of the quoted prompt text entirely, across all 9 entries.

## Revision — removed rendered chat-UI screens from every prompt (task 12)

Flagged, correctly: several prompts (items 1, 2, 4, 7, and the video) described photographing a screen showing a "conversational AI interface," a "search result," or "an AI chat answer." A generator rendering that produces a fake, generic chatbot/search UI on screen — and displayed on Adviciya's own site, that reads as Adviciya's own product interface. Adviciya is an Answer Engine Optimisation agency; it does not build or operate an AI chat product. Showing one, however genericized, misrepresents what the business does — this is a factual-accuracy problem, not a style preference.

**Fix**: rewrote every affected prompt so no screen, app, or interface is ever legible in frame. Each screen is now explicitly angled away from camera or out of focus, existing only as a light source or a glow/prominence cue — the same underlying ideas (a question about to be asked, an answer complete, one result stronger than another, many devices vs. one) are now carried entirely through the person, the light, and composition, never through rendered software content. Added a hard constraint at the top of `prompts.md` itself so this rule travels with the file rather than depending on being remembered:

> Never render any chat/assistant interface, app UI, or software screen — not ChatGPT's, not any other real product's, and not an invented one either.

Items 3, 5, 6, 8 were never at risk (corridor/light, path, window, video-frame-extraction — no screens involved) and needed no change.

## Revision — `prompts.md` trimmed down to generation input only (task 11)

`new_img-vid-prompt/prompts.md` had accumulated a lot of process narration directly in the file — a "Why this exists" essay, multiple "Revision note (task N)" sections explaining what changed and why, task/BUG-ID cross-references, "was zone X before" history for every entry. None of that is needed by whoever is actually pasting these prompts into a generator; it made the file harder to use for its one job. Rewritten to keep only what's actually needed per item: what it replaces, where it's used, the upload reference, type, aspect ratio, the prompt itself, and any note that changes how you'd actually use it (the hero's overlay dependency, item 7's zone-mismatch decision, item 8's extract-don't-generate instruction). All the history, reasoning, and revision tracking that used to live in the file now lives here instead, where it belongs — this task file is the record of what changed and why; the prompt file is just the prompts.
