# New Image / Video Generation Prompts — Adviciya Landing Page

Single prompt file, per `tasks/rules.md` rule 1 (no page text/copy is touched by this task) and the user's instruction to keep everything in one file — no extra files in this folder.

## Why this exists

Every visual on the site today is an abstract line drawing (thin strokes, dashed rows, empty rectangles) rendered as flat art on a warm neutral or near-black ground. That reads as noise to a real visitor — lots of lines with no obvious subject, nothing a person can look at and immediately understand. The goal of this task is to replace each of those with a **simple, realistic, meaningful 4K image** that a visitor understands in one glance, while still expressing the same underlying idea the current drawing expresses (each idea is written out below, taken from the site's own `alts` descriptions in `src/content/sections.ts` — nothing invented).

Style baseline for every prompt below (repeat this in the generator alongside the specific prompt):
- **Photoreal, cinematic, shot on a modern full-frame camera, 4K, sharp focus, natural lighting** — not a 3D render, not a flat vector illustration, not an abstract line/data diagram.
- **Simple composition, one clear subject, generous negative space** — these sit inside a tightly framed "plate" on the page, so busy/cluttered images fail even if they're technically photoreal.
- **Color grade must match the zone the image sits in** (see each entry) and may carry a small, deliberate touch of the brand red — never a full-image red wash.
- No on-image text, no UI mockups/screenshots as the whole subject, no literal charts/graphs, no embedded logo in the image itself.

Brand reference to upload alongside every prompt (for palette/mood grounding, not to be rendered into the image):
- Dark-zone images (zone 0 / zone 1 backgrounds): `public/brand/logo-ondark.png`
- Light-zone images (zone 2 / zone 3 backgrounds): `public/brand/logo-onlight.png`
- Brand accent red: `#e4231c` (dark zones) / `#961111` (light zones) — the logo's own mark color.

Zone grounds, for color-matching each image's grade:
- Zone 0: near-black `#0B0B0A`
- Zone 1: dark warm brown-black `#1A1817`
- Zone 2: warm off-white `#E8E3DC`
- Zone 3: near-white `#FBFAF8`

## Revision note (task 03)

Task 03 changed the site from a monotonic dark→light layout to alternating black/white chunks. Five sections' backgrounds flipped: **Markets and Method are now zone 3 (white)** (were zone 1, dark), and **Business, Ranking and Now are now zone 0 (black)** (were zone 2, light). That changes which palette several of the prompts below should target, since the style baseline above says each image's grade should match the zone it sits in. Entries 2, 4, 5, 6 and 7 below have been updated to match the new zones; entries 1, 3, 8 and 9 are unaffected (their sections didn't change zone, though 8/9's *section* — Markets — did, see that entry).

---

## 1) Hero image

- **Replaces**: `public/images/art-hero.webp`
- **Used in**: `Intro.tsx` (the hero section, zone 0)
- **Upload**: `public/brand/logo-ondark.png` (palette/mood reference only)
- **Type**: image
- **Aspect ratio**: `1659 / 948` (≈ 1.75:1 — a wide, slightly-shorter-than-16:9 letterbox frame)
- **Idea it must carry** (from `alts.hero`): *"An answer assembling from many sources, with your brand's row drawn and empty."*
- **Prompt**:
  > A photoreal close-up of a person's hands typing a question into a sleek AI chat assistant on a laptop, shot at night in a dark, minimal home-office setting lit only by the laptop screen's warm glow and one soft off-camera light. The screen shows a clean, modern conversational AI interface mid-response, with several source citations/snippets subtly stacked and converging toward one answer card, framed so the viewer reads it as "an answer being built from many places" without any readable text needing to be sharp. One space in the layout is visibly empty/blank, waiting to be filled. Near-black background (#0B0B0A), warm screen glow, one small, deliberate accent of brand red (#e4231c) somewhere in the interface glow. Cinematic, shallow depth of field, 4K, understated and premium — not busy, not futuristic sci-fi, not covered in abstract lines or data-visualization graphics.
- **Technical note (read before replacing this file)**: `art-hero.webp` currently drives an animated overlay — `src/lib/motion/heroArt.ts` stores exact pixel coordinates traced from the *line strands* in the current artwork (via `npm run trace-art`), and the hero's light-travel animation runs along those traced lines. A realistic photograph has no line strands for the tracer to find, so **the hero's line-travel overlay animation cannot simply be pointed at the new file** — the overlay will need to be redesigned or removed as its own follow-up step once this new hero image exists. This is called out here so it isn't a surprise later; it is not a text/copy change and does not conflict with rule 1.

---

## 2) Rank comparison image

- **Replaces**: `public/images/art-rank.webp`
- **Used in**: `SeoAeo.tsx` (zone 0, ratio `4 / 5`) and `Ranking.tsx` (**zone 0 as of task 03** — was zone 2, ratio `3 / 4`). Both consumers are now dark, so this is simpler than before task 03: one consistent dark palette works for both placements (previously Ranking's zone 2 didn't actually match this prompt's already-dark palette — that mismatch is now resolved by the zone flip).
- **Upload**: `public/brand/logo-ondark.png`
- **Type**: image
- **Aspect ratio**: generate at `4 / 5` (portrait) — it is reused cropped to `3 / 4` elsewhere via center-crop, so keep the main subject centered
- **Idea it must carry** (from `alts.rank`): *"The same brand measured twice: strong in ranked results, barely present in AI answers."*
- **Prompt**:
  > A photoreal split composition: on one side, a smartphone screen glowing brightly, clearly showing a strong, top-of-list search result highlighted; on the other side, the same phone (or a second phone) showing an AI chat answer where the brand's presence is faint, dim, or trailing off into shadow. Shot as a clean product-style photograph, dark tabletop surface, single dramatic side light, shallow depth of field. Near-black to dark-brown background (#0B0B0A to #1A1817), one small brand-red (#e4231c) highlight on the strong side only. Portrait framing, simple, two-part visual comparison a viewer understands in one second — not a chart, not a graph, not text-heavy.

---

## 3) Crawl / blocked-path image

- **Replaces**: `public/images/art-crawl.webp`
- **Used in**: `Understood.tsx` (zone 0, ratio `21 / 9` desktop / `16 / 9` mobile — ultra-wide banner)
- **Upload**: `public/brand/logo-ondark.png`
- **Type**: image
- **Aspect ratio**: generate at `21 / 9` (ultra-wide); ensure the subject is centered so it still reads correctly cropped to `16 / 9`
- **Idea it must carry** (from `alts.crawl`): *"A path enters a site, meets blocks it cannot read, and stops."*
- **Prompt**:
  > A photoreal, ultra-wide cinematic shot of a single beam of light or fiber-optic glow traveling along a dark corridor or server-room aisle, only to hit a solid closed door or wall and stop — the light visibly pooling against the obstruction rather than passing through. Moody, near-black environment (#0B0B0A), practical lighting only (the light source itself plus faint ambient glow), one subtle brand-red (#e4231c) accent where the light meets the obstruction. Wide, cinematic, shallow depth of field, minimal and legible at a glance — a viewer should immediately read "something trying to get through and being stopped," not an abstract diagram.

---

## 4) Markets / many-questions-one-intent image

- **Replaces**: `public/images/art-markets.webp`
- **Used in**: `Business.tsx` (**zone 0 as of task 03** — was zone 2, ratio `16 / 9`)
- **Upload**: `public/brand/logo-ondark.png` (was `logo-onlight.png` before task 03's zone flip)
- **Type**: image
- **Aspect ratio**: `16 / 9`
- **Idea it must carry** (from `alts.markets`): *"Many phrasings scattered, three resolving to one intent."*
- **Prompt**:
  > A photoreal overhead or three-quarter shot of several smartphones or notepads laid out on a dark, warm-neutral surface (matching a near-black #0B0B0A tabletop), each glowing screen showing a different language or a differently phrased question, arranged so the eye naturally travels from the scattered, dimmer devices toward one phone lit brightly in warm focus that clearly stands out as the "resolved" one. Moody, low-key lighting with the phone screens as the main light sources, minimal styling, a small brand-red (#e4231c) accent on the single focused device only. Clean, editorial product-photography style, simple enough that a viewer reads "many questions, one clear answer" without needing labels.

---

## 5) Method / five-stage-route image

- **Replaces**: `public/images/art-method.webp`
- **Used in**: `Method.tsx` (**zone 3 as of task 03** — was zone 1, ratio `7 / 8`, no parallax — this one holds still)
- **Upload**: `public/brand/logo-onlight.png` (was `logo-ondark.png` before task 03's zone flip)
- **Type**: image
- **Aspect ratio**: `7 / 8` (near-square, slightly tall)
- **Idea it must carry** (from `alts.method`): *"The five stages as one continuous route."*
- **Prompt**:
  > A photoreal top-down or three-quarter shot of a single winding path — a literal road, trail, or river seen from above, or a length of rope/cable laid out on a bright surface in one continuous curve — with five small, evenly spaced markers or light points along its length from start to end, framed so the whole route is visible in one continuous line rather than as separate segments. Bright, near-white ground (#FBFAF8), soft natural daylight tracing the path with a gentle shadow, one brand-red (#961111) marker only at the final point. Simple, near-square framing, minimal and calm — a viewer should read "one continuous journey with five stops" instantly.

---

## 6) Window-of-opportunity image

- **Replaces**: `public/images/art-window.webp`
- **Used in**: `Now.tsx` (**zone 0 as of task 03** — was zone 2, ratio `21 / 9` desktop / `16 / 9` mobile)
- **Upload**: `public/brand/logo-ondark.png` (was `logo-onlight.png` before task 03's zone flip)
- **Type**: image
- **Aspect ratio**: generate at `21 / 9`, subject centered so it still works cropped to `16 / 9`
- **Idea it must carry** (from `alts.window`): *"A window of opportunity, wide now and narrowing as more brands establish authority."*
- **Prompt**:
  > A photoreal, ultra-wide shot of a literal open window or doorway at night or dusk, in a dark, minimal room (near-black #0B0B0A walls), with warm light spilling in through the opening as the clear, bright focal point of an otherwise dark frame — the opening itself reads as generous and wide open right now, a bright invitation against the dark. Simple architecture, no clutter, a faint brand-red (#e4231c) accent only as a small detail (e.g. a thin frame edge or a single object catching the light). Clean, editorial, calm, cinematic — a viewer should read "a wide-open opportunity, right now" in one glance, not an abstract shrinking-gap graphic.

---

## 7) Resolved / brand-inside-the-answer image

- **Replaces**: `public/images/art-resolved.webp`
- **Used in**: `Enquiry.tsx` (zone 3, ratio `16 / 10`, unchanged) and `Ranking.tsx` (**zone 0 as of task 03** — was zone 2, ratio `3 / 4`)
- **⚠️ Zone mismatch introduced by task 03**: before task 03, both consumers were light-family (zone 3 and zone 2), so one light-toned photo worked cleanly for both. Now Ranking is black while Enquiry is still white — the same image has to sit on opposite grounds. Every image on the page renders inside `MediaPlate`'s own bordered "plate" (a hairline border + its own background, from `src/components/ui/MediaPlate.tsx`), which already visually separates the photo from the page ground — so this isn't a broken/illegible outcome, but it is a real change: **in Ranking, this will now read as a bright plate set against a black section**, rather than blending into a light one. That's a legitimate, common design move (a lit highlight in a dark section) but it's different enough from how every other image on the page behaves that it's worth a deliberate call, not a silent default. Recommend one of:
  1. Keep the single light-toned photo below as-is (simplest — no new asset) and treat the bright plate on black in Ranking as an intentional accent. **This is the default assumed by the prompt below.**
  2. Generate a second, dark-toned variant specifically for the Ranking placement (a real second file + a small code change to `Ranking.tsx`'s `src` prop for that one instance) if the client wants strict per-section tonal matching everywhere. Not built here — flag to the client/dev if wanted.
- **Upload**: `public/brand/logo-onlight.png`
- **Type**: image
- **Aspect ratio**: generate at `16 / 10`; keep the subject centered so it also works cropped to `3 / 4`
- **Idea it must carry** (from `alts.resolved`): *"The completed path: your brand inside the answer."* — this is the light-zone, "completed" mirror of the hero image (#1), so it should feel like the same visual world as the hero, resolved and bright instead of dark and open.
- **Prompt**:
  > A photoreal close-up of the same kind of AI chat assistant interface as the hero image, now shown in bright, warm daylight on a laptop or tablet in a clean, minimal light-toned setting (near-white #FBFAF8 surroundings). The answer on screen is complete this time — the previously empty slot from the hero image is now clearly filled, in warm focus, unmistakably "resolved." Soft natural daylight, shallow depth of field, one small brand-red (#961111) accent in the completed element only. Simple, calm, premium — a viewer should read "the answer is complete" without needing to read any actual text on screen.

---

## 8) Hero-loop poster frame

- **Replaces**: `public/images/hero-loop-poster.jpg`
- **Used in**: `VideoBand.tsx` (inside `Markets.tsx`, **zone 3 as of task 03** — was zone 1) as the video's poster/first-paint image
- **Type**: image (but see note — do not generate this one separately)
- **Note**: per the existing project convention already written in `VideoBand.tsx` (`ffmpeg -i public/video/hero-loop.mp4 -frames:v 1 public/images/hero-loop-poster.jpg`), this file is meant to be **extracted directly from the new brand film (item 9 below)** once that video exists, not generated on its own — otherwise the poster and the video's first frame will visibly mismatch on load.

---

## 9) Brand film video

- **Replaces**: `public/video/hero-loop.mp4`
- **Used in**: `VideoBand.tsx` (inside `Markets.tsx`, **zone 3 as of task 03** — was zone 1)
- **Note on the zone flip**: unlike the `MediaPlate` images above, `VideoBand` is a full-bleed, opaque band (`h-[420px]`+, `overflow-hidden`, its own internal dark scrim for text legibility) — it isn't a bordered "plate" sitting on the page ground, it fully covers its own rectangle. So the video's own dark tone does **not** need to change just because Markets is now a white section; a cinematic dark video band dropped into a light section is itself a deliberate, common high-end pattern (Apple/Stripe-style contrast moment) rather than a mismatch. Keeping the video's existing dark grade below is the recommendation — no change needed to this prompt.
- **Upload**: `public/brand/logo-ondark.png`
- **Type**: video
- **Aspect ratio**: `16 / 9` (the band is `aspect-video`, looped, muted, plays on view)
- **Idea it must carry** (from `alts.video`, *"Adviciya brand film"*), matching the section it sits in — global markets, businesses being understood everywhere they're searched from
- **Prompt**:
  > A short (6–10 second), photoreal, seamlessly loopable cinematic brand clip: soft, slow camera movement across a series of simple, real-world moments — a person checking their phone in different natural settings/cities, warm ambient light, calm and premium in tone, dark-to-warm color grade (#1A1817 base) with a single restrained brand-red (#e4231c) accent appearing once. No on-screen text, no logos baked into the footage, no fast cuts or busy motion graphics — steady, minimal, real. The loop's first and last frame should match closely enough to play seamlessly on repeat.

---

## Summary table

| # | File | Section | Zone (post task 03) | Ratio | Type |
|---|---|---|---|---|---|
| 1 | art-hero.webp | Intro | 0 | 1659/948 | image |
| 2 | art-rank.webp | SeoAeo, Ranking | 0 / 0 *(was 0/2)* | 4/5 (→3/4 crop) | image |
| 3 | art-crawl.webp | Understood | 0 | 21/9 (→16/9 crop) | image |
| 4 | art-markets.webp | Business | 0 *(was 2)* | 16/9 | image |
| 5 | art-method.webp | Method | 3 *(was 1)* | 7/8 | image |
| 6 | art-window.webp | Now | 0 *(was 2)* | 21/9 (→16/9 crop) | image |
| 7 | art-resolved.webp | Enquiry, Ranking | 3 / 0 *(was 3/2)* — ⚠️ mixed family now, see item 7 | 16/10 (→3/4 crop) | image |
| 8 | hero-loop-poster.jpg | VideoBand (Markets) | 3 *(was 1)* | 16/9 | image (extract from #9) |
| 9 | hero-loop.mp4 | VideoBand (Markets) | 3 *(was 1)* — video is full-bleed/opaque, palette unaffected | 16/9 | video |

Swapping each file at its existing path is the entire replacement procedure — per `src/components/ui/MediaPlate.tsx`'s own design note (PRD E17), no layout depends on a specific image, aside from the hero's overlay dependency called out in item 1.
