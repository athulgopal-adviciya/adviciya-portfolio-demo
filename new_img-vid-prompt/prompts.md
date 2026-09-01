# Image Generation Prompt — Understood Section Image, Redone

`art-crawl.webp` is the "path blocked" corridor photo — its concept describes the *problem* half of section 03 ("if your website is difficult to interpret, AI may completely ignore you"). But it's placed after the section's three-step solution list (`s03.acts`: identify the intent / structure content / strengthen authority) and right before the closing line "being visible starts with being understood" (`s03.p6`). At that position it needs to be a resolution image, not a blocked one — the two ideas contradict each other sitting back to back. Replacing it entirely.

**Hard rule: no people.** Object/architectural photograph only.

**Hard rule:** never render any chat/assistant interface, app UI, or software screen.

**Hard rule:** one clear subject. No abstract diagrams, charts, or busy compositions.

---

## Understood section image (redo)

- **Replaces:** `public/images/art-crawl.webp`
- **Used in:** `src/components/sections/Understood.tsx:104-121` (section `understood`, `zone={0}`, dark; desktop ratio `21 / 9`, mobile ratio `16 / 9`, same file) — placed directly after the `s03.acts` three-step list and directly before `s03.p6`, "Because being visible starts with being understood."
- **Aspect ratio:** 21:9 desktop / 16:9 mobile crop of one wide photo
- **Upload reference:** `public/brand/logo-ondark.png`
- **Note:** once generated, this needs a new `alts` entry in `src/content/sections.ts` — the existing `alts.crawl` ("A path enters a site, meets blocks it cannot read, and stops") describes the old blocked-path photo, not this one.

**Why this concept:** the corridor motif is worth keeping — it's this section's established visual language — but flipped to its resolved state, mirroring how `art-hero.webp`/`art-ranking-trophy.webp`-style pairs elsewhere on this site show a "before" state and an "after" state as the same physical space. Here it's one section carrying both halves of its own argument: the path that was blocked earlier is now open, right where the copy turns to "understood."

**Prompt (paste this whole block):**
> Aspect ratio 21:9 (also crops safely to 16:9 — keep the subject centered so both crops stay legible). A photoreal architectural interior photograph, no people in frame: a long, dark corridor shot straight down its center line, ending this time at an open doorway rather than a blocked one — the steel shutter that would have sealed the far end is fully raised out of frame, and warm light floods through the open doorway into the corridor, reaching all the way toward camera. A faint haze in the corridor air makes the light beam visible traveling its full length, uninterrupted. Ground tones near `#0B0B0A`. One small `#E4231C` accent — a thin strip light or small sign beside the now-open doorway — with a soft glow. Single hard light source (the doorway itself), one haze touch, nothing else added. Shot on a full-frame mirrorless camera, 24mm wide-angle lens, natural film grain, HDR dynamic range, 8K resolution. Avoid: people, hands, faces, silhouettes, any closed door, shutter, or barrier anywhere in frame, teal/cyan or magenta color cast, garbled text, watermark, UI elements, app interface, cartoon or illustration look, 3D render look, low resolution, staged/theatrical composition.
