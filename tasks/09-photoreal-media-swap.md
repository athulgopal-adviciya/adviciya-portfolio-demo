# 09 — Swap in the generated photoreal media, retire the line-art system

## Starting state (verified before any change)

`git status` showed:
- 7 new, untracked PNGs dropped into `public/images/`: `art-crawl.png`, `art-hero.png`, `art-markets.png`, `art-method.png`, `art-rank.png`, `art-resolved.png`, `art-window.png` — the photoreal replacements generated from `new_img-vid-prompt/prompts.md`.
- `public/video/hero-loop.mp4` already modified in place (new brand film dropped in over the old one).
- The 7 old line-art `.webp` files still present alongside the new PNGs.
- A stray empty directory `public/images/NEW/` — not referenced anywhere in the code, not part of this generation batch. Deleted as unrelated clutter.

Every new PNG's real pixel dimensions were checked with `sharp` against the ratio each component actually requests (`MediaPlate`'s `ratio` prop / `Intro.tsx`'s `aspect-[1659/948]`), not assumed:

| File | Generated px | Ratio | Required | Match |
|---|---|---|---|---|
| `art-hero.png` | 1658×949 | 1.747 | 1659:948 (1.750) | yes, within rounding |
| `art-crawl.png` | 1915×821 | 2.333 | 21:9 (2.333) | exact |
| `art-window.png` | 1915×821 | 2.333 | 21:9 (2.333) | exact |
| `art-markets.png` | 1672×941 | 1.777 | 16:9 (1.778) | exact |
| `art-method.png` | 1173×1341 | 0.875 | 7:8 (0.875) | exact |
| `art-rank.png` | 1122×1402 | 0.800 | 4:5 (0.800) | exact for `SeoAeo.tsx`'s `4/5` consumer |
| `art-resolved.png` | 1586×992 | 1.599 | 16:10 (1.600) | exact for `Enquiry.tsx`'s `16/10` consumer |

**Flagged, not silently fixed:** `art-rank.png` (0.800) also has to serve `Ranking.tsx`'s `3/4` (0.75) crop, and `art-resolved.png` (1.599) also has to serve `Ranking.tsx`'s `3/4` (0.75) crop. Both `MediaPlate` instances use the default center focal point (`50% 50%`) — nobody passed a custom `focal`. A 1.6-ratio photo cropped down to 0.75 by `object-cover` loses a large fraction of the frame off the sides. This was already flagged as an open design call in `prompts.md` item 7 (the light/dark zone mismatch); it's now also a *crop* concern, not just a color one. **Action taken:** left the default center focal point as-is (least-surprise default), but this is called out below as something to eyeball once the site is running — if the crop cuts something important, the fix is a `focal="50% 30%"`-style prop on the `3/4` `MediaPlate` calls in `Ranking.tsx:53-54`, not a new image.

## What this task does

1. Convert the 7 new PNGs to `.webp` at their existing filenames, replacing the old line-art `.webp` files in place — the swap procedure `MediaPlate.tsx`'s own design note describes (PRD E17: "replacing the file at `src` is the entire swap procedure").
2. Delete the source PNGs from `public/images/` once converted — the site only ever served `.webp` here; shipping multi-megabyte PNGs alongside them in `public/` would bloat every deploy for no reason.
3. Retire the hero's line-trace overlay (`HeroArtMarks`, `src/lib/motion/heroArt.ts`) — flagged as a known dependency back in `prompts.md`/task 02: the overlay animates lights along pixel coordinates traced *from the old line-art PNG*. A photoreal image has no lines to trace, so left wired in it would either animate over nothing meaningful or, if `npm run trace-art` were re-run, fail outright — **`scripts/trace-hero-art.mjs` does not exist in this checkout at all**, despite `package.json` referencing it (`trace-art`, `make-art`, `check-images`, `check-copy`, `check-prose` — the whole `scripts/` directory is missing). That's a pre-existing gap in this repo, not something this task caused, but it means "regenerate the trace" was never actually an option here. Removing the overlay is the only executable path forward.
4. Delete the stray `public/images/NEW/` empty directory.

## Update — video fixes done via `ffmpeg-static` (no system ffmpeg needed)

The two items originally flagged as blocked turned out not to need a system install. `ffmpeg-static` (npm) ships a real prebuilt `ffmpeg.exe` binary as a package asset — `npm install --save-dev ffmpeg-static` pulls it in, no OS-level dependency, no PATH changes. Added it as a proper devDependency rather than a throwaway `--no-save` install, since it's now the documented way to redo this if the video is regenerated again.

**What inspecting the raw footage found, that the original request didn't know about:** the "Gemini sparkle watermark" was the smaller of two problems. The opening ~1.7 seconds of the generated clip render a full fake camera-app HUD across all four corners — "85mm" and a red REC dot (top-left), a battery icon and "h" (top-right), the hex code "#0B0B0A" (bottom-left), "24fps" (bottom-right) — almost certainly because the prompt's own camera/color-spec language ("85mm f/1.4 lens", "#0B0B0A") got rendered as literal on-screen UI text by the video model, rather than treated as generation parameters. That's a direct violation of this project's own oldest, most-repeated rule (task 02, task 12: never render any UI element) — worse than the sparkle mark, and something a corner crop alone wouldn't fix.

Verified frame-by-frame with extracted PNGs (not assumed): the HUD is present through ~1.2s, gone by ~1.7s. The small four-pointed sparkle icon, bottom-right, is present for the entire clip.

**Fix applied**, one `ffmpeg` pass:
```
ffmpeg -i public/video/hero-loop.mp4 -ss 2.0 -vf "delogo=x=1680:y=820:w=160:h=150" -an \
  -c:v libx264 -pix_fmt yuv420p -profile:v high -crf 18 -preset slow -movflags +faststart \
  public/video/hero-loop.mp4
```
- `-ss 2.0` trims the HUD-affected opening entirely (past 1.7s with margin), shortening the clip from 10s to 8s.
- `delogo=x=1680:y=820:w=160:h=150` removes the sparkle mark for the remaining duration — this filter interpolates the patch from surrounding pixels rather than flat-filling it, which matched the shot's subtle grain better than a solid-color box would have.
- `-an` drops the audio track — `VideoBand.tsx` always renders the video `muted`, so it was dead weight.
- Re-verified the result frame-by-frame (start/mid/end) after the pass: no HUD, no sparkle mark, anywhere in the 8s clip.

**`hero-loop-poster.jpg` regenerated from the now-clean file**, from a frame 0.3s before the end (bulb fully lit red, held state — matches the prompt's "final held frame" description), and wired back into `VideoBand.tsx` via a restored `poster=` attribute, since the file no longer risks the stale-still mismatch that was the reason it had been left unwired.

**Also removed:** `VideoBand.tsx` carried a hand-tuned CSS `<span>` (a radial-gradient patch at the mark's measured position) as a stopgap for not having video tooling available at the time. Since the mark is now cropped out of the video file itself — a fix that can't drift out of alignment the way a CSS overlay could if the footage's crop or scroll-scale ever changes — that patch is dead code and was deleted.

**Known limitation, not fixed (out of scope for a cleanup pass):** the clip starts dark and ends lit red, so `VideoBand.tsx`'s `loop` attribute will produce a visible jump back to dark at each loop restart — true of the original clip too, not something this pass introduced. Actually closing that loop means re-shooting/re-generating the ending to match the opening, which is a content decision, not a technical cleanup.

## Follow-up — Ranking.tsx's two plates were force-cropped, replaced with dedicated images

Flagged after the fact (by the user, correctly): `Ranking.tsx`'s two `3/4` plates were both sharing files built for other ratios — `art-rank.webp` (4:5, also used by `SeoAeo.tsx`) and `art-resolved.webp` (16:10, also used by `Enquiry.tsx`) — so `object-cover` was cutting a large fraction off both photos to force them into a portrait box neither was composed for. This was already noted as an open concern earlier in this same task file, under "flagged, not silently fixed" — it just hadn't been acted on yet.

Fix: three new dedicated prompts written (`new_img-vid-prompt/prompts.md`, now trimmed to hold only these three), generated, and installed:
- `art-rank.webp` — regenerated as a new concept (a tilted mechanical balance scale) rather than reusing the old gauge-dial one; stays 4:5, `SeoAeo.tsx`-only now.
- `art-ranking-trophy.webp` (new) — 3:4, generated at that ratio directly, no crop. `Ranking.tsx:53`.
- `art-ranking-conversation.webp` (new) — 3:4, generated at that ratio directly, no crop. `Ranking.tsx:54`.

All three verified with `sharp` before conversion (0.8003 ≈ 4:5, 0.75 exactly ×2) — no cropping was needed on any of them, confirmed rather than assumed. Converted PNG→WebP the same way as the rest of this task, source PNGs deleted after.

Code changes: `src/content/sections.ts` gained two new `alts` entries (`rankingTrophy`, `rankingConversation`) rather than reusing `alts.rank`/`alts.resolved`, whose wording ("measured twice", "the completed path") described the old shared photos, not these new dedicated ones. `Ranking.tsx`'s two `MediaPlate` calls and its top-of-file doc comment updated to match. `typecheck` and `lint` both pass.

## Verification

- `npm run typecheck` and `npm run lint` after the `Intro.tsx`/`HeroArtMarks` removal, since it touches a client component with hooks and an SVG overlay import chain.
- Manual visual check once `npm run dev` is running: `Ranking.tsx`'s two `3/4` plates (`art-rank`, `art-resolved`) for the crop concern above; the hero section for the now-static (non-animated) artwork; the `now`/`understood` sections for their dual desktop/mobile crops of `art-window`/`art-crawl`.
