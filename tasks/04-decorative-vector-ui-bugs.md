# 04 — Bug report: meaningless decorative line/vector UI elements

Strictly follows `tasks/rules.md` rule 1: this is a UI/graphics bug report only — no page text/copy is proposed to change anywhere in this document.

**Status: FIXED**, including a correction pass. All 7 bugs removed, but three of the removals (Ranking's chart, Markets' diagram, VideoBand's controls) initially left plain, un-replaced empty space where the mark used to be — outright removal, not the "replace with something meaningful" half of the instruction. A second pass added real, meaningful replacements at each of those spots (see "Design-restoration pass" below). Pending manual browser QA and `npm run verify` — `node_modules` isn't installed in this environment, so nothing could be run here. See "Progress" at the bottom.

## Summary

Across the page there is a recurring pattern of small decorative SVG/vector marks — thin lines, chevrons, empty or dashed boxes, a "play button" and a "mute" glyph — that visually resemble real, interactive UI (arrows, accordions, checkboxes, video controls) but do nothing: no click handler, no state, no accessible name, most are `aria-hidden="true"`. To a real visitor these read as unexplained UI chrome rather than as the abstract "visual argument" they were designed to be. This matches exactly what was reported: confusing, purposeless-looking vector clutter, repeated in slightly different shapes section after section.

## Root cause

This isn't six unrelated bugs — it's one systemic pattern with a clear origin in the code's own history. Searching the codebase turns up a repeated sequence of comments tagged `BUG-002` (an earlier internal bug ID) describing the same move over and over: a mark used to carry a **word** next to it — "Scroll", "your brand" / "your expertise" / "your content", "no answer" / "someone else", a chart's axis labels — and that word got deleted because it wasn't present in the approved content sheet (`prd/content-sheet.md`), which this project enforces strictly (see `tasks/rules.md` rule 1 — the same rule this task itself must respect). Each time, the developer's fix was: **keep the geometric mark, delete the word, and trust the mark to "read on its own."**

That trust doesn't hold up in practice. A line, a chevron, an empty dashed box, or a bar chart with no axis labels does not communicate on its own to a first-time visitor — it just looks like UI chrome with the label missing. The fix direction that's needed is not "put the words back" (that would break rule 1 the same way the original captions did — inventing/paraphrasing copy not in the sheet) — it's **replace the mark itself** with something that either (a) is unambiguously non-interactive decoration (so it doesn't invite a click/tap that goes nowhere), or (b) is dropped entirely where it adds no information, per the instruction to prefer removal or a better non-line-based treatment over keeping confusing vectors.

## Bugs found

### BUG-101 — Hero "scroll" cue reads as an unexplained arrow, not a scroll hint
- **File**: `src/components/sections/Intro.tsx:120–131`
- **What's there**: a short vertical accent-colored line fading to transparent, with a small chevron underneath it, sitting alone beneath the two example-question card at the bottom of the hero. `aria-hidden="true"` — screen readers skip it entirely.
- **Code's own history**: the comment directly above it (`BUG-002 D3`) says the word "Scroll" used to sit beside this exact mark and was removed as invented copy, "turned vertical-and-longer and given a chevron so it reads as a direction on its own."
- **Why it's confusing**: a lone thin line with a chevron, floating with no label, doesn't unambiguously say "scroll down" — it can read as a stray arrow icon or a broken element, exactly as reported.
- **Not interactive**: correctly `aria-hidden`, no click handler — so it isn't misleading a user into clicking something dead, but it also isn't functioning as an effective scroll affordance, which was its entire purpose.

### BUG-102 — Trailing accent line above the Markets closing statement
- **File**: `src/components/sections/Markets.tsx:73–107` (the mark is at line 97, directly above the `s.b4` closing line "Your digital presence should be ready to meet them there.")
- **What's there**: a full SVG figure directly above the closing statement — three curved lines of different weights converging on an outlined box with a filled mark inside it. No per-line caption; the only nearby text is a general paragraph above it, not visually tied to the diagram.
- **Why it's confusing**: same failure as BUG-104 — an unlabeled line diagram with no legend reads as noise, not argument, especially sitting immediately above a one-line closing statement it isn't obviously connected to.
- **Correction**: the first implementation pass only removed one stray trailing line off this figure and left the rest of the diagram in place, which is why it was still visible after the initial fix — caught on a second pass after it was flagged again. Now removed in full; see "Fixes applied" below.

### BUG-103 — "Open slot" boxes next to each Business query look like accordion/expand controls
- **File**: `src/components/sections/Business.tsx:48–67`, using `src/components/ui/Slot.tsx` (`state="open"`)
- **What's there**: beside each of the three example questions ("Who are the leading providers of … in Saudi Arabia?" etc.), a bordered square box containing a small downward-pointing chevron/caret mark.
- **Why it's confusing**: a bordered box with a chevron inside, sitting to the right of a line of text, is a near-exact visual match for a common accordion/expand-row control. A visitor will reasonably expect clicking it to expand something. It does nothing — no `onClick`, no `role="button"`, and it's `aria-hidden="true"`, so it isn't even announced as content, let alone as interactive. This is the clearest case of a decorative mark accidentally mimicking a real, expected UI affordance.
- **Component's own doc comment** (`Slot.tsx:22-23`) states this is intentional: *"The slot is decorative — the sentence beside it carries the meaning — so the whole thing is aria-hidden."* In practice the sentence beside it does not obviously connect to what the box means (a "reachable" answer slot), and the chevron-in-a-box shape overrides that intent visually.

### BUG-104 — Unlabeled two-bar chart under the Ranking pull-quote
- **File**: `src/components/sections/Ranking.tsx:41–62`
- **What's there**: directly below the pull-quote "Ranking gets you on the page. AEO helps you become part of the conversation," a small SVG with two horizontal "track" lines and two accent bars on top of them (one long and solid, one short and dashed), no axis, no legend, no numbers.
- **Code's own history**: the comment above it (`BUG-002 B4/C4`) confirms the caption and four bar labels ("RANKED RESULTS", "AI ANSWERS", "strong", "barely there") were removed as not-in-sheet, leaving only the bare geometry.
- **Why it's confusing**: without any label, a bar chart communicates only "two things, of different lengths" — it does not say what is being measured, which several sentences above it do explain, but the visual burden of connecting three paragraphs of prose to an unlabeled chart 40+ px below them is on the visitor, and most won't do it. Reads as decorative filler lines rather than as data.

### BUG-105 — Square "answer slot" boxes beside each of the four closing questions
- **File**: `src/components/sections/Questions.tsx:30–55`, using `src/components/ui/Slot.tsx` (`state="empty"` / `"taken"`)
- **What's there**: beside each of "Will your brand be mentioned?", "Will your expertise be visible?", "Will your website provide the answer?", and "Or will someone else take that opportunity?", a square box — dashed and empty for the first three, filled solid for the last.
- **Why it's confusing**: same shape family as BUG-103, so the same "this looks clickable/like a checkbox or status indicator" problem applies, compounded by having four of them in a row, which reads even more like a checklist or form than a single instance does. `aria-hidden="true"` again means screen reader users get nothing here at all — the visual metaphor (empty vs filled) carries 100% of the intended meaning and is the only thing lost for those users.

### BUG-106 — Fake video player controls on the brand video band
- **File**: `src/components/sections/VideoBand.tsx:137–152`
- **What's there**: bottom-right of the video band, a bordered square with a play-triangle icon inside it, and beside it a crossed-out speaker (mute) icon. Below that, a thin progress-bar-style line with a partial accent fill.
- **Why it's confusing**: this is the most visually literal case — it is a pixel-for-pixel recognizable video player UI (play button, mute toggle, scrub bar) sitting on top of an actually-playing video. Every visitor's instinct will be to click the play button or the mute icon. None of it responds: there's no `onClick`, no `<button>` element, no `role`, and it's `aria-hidden="true"`. The video already autoplays/pauses itself via `IntersectionObserver` and is always muted — so this chrome doesn't even reflect real state, it's pure decoration shaped exactly like functioning controls. This is the single highest-risk item in this report: it doesn't just look ambiguous, it actively invites a specific interaction (click to play/unmute) that the page cannot fulfill.

### BUG-107 — Footer background is a field of 44 random decorative lines
- **File**: `src/components/common/FooterField.tsx`, rendered by `src/components/common/Footer.tsx:24`
- **What was there**: a full-bleed SVG behind the entire footer — 44 procedurally-generated, randomly-positioned horizontal lines at low opacity, plus 5 curved lines converging on an outlined box, plus a separate "accent row" line reaching the box.
- **Why it's confusing**: this is the single largest-by-count instance of the exact pattern reported — a dense field of unlabeled lines sitting behind real content (logo, nav, contact link) with no explanation. Flagged directly by the user ("even in footer there is lines, lines everywhere") after the initial 6-bug pass; added here as the 7th.

## Fixes applied

| Bug | Fix |
|---|---|
| BUG-101 | `Intro.tsx` — line+chevron replaced with a plain double-chevron "scroll for more" mark (no line). |
| BUG-102 | `Markets.tsx` — the entire converging-lines diagram removed (not just its trailing line, as the first pass did). `s.p3` already states the claim in words. |
| BUG-103 / BUG-105 | `Slot.tsx` redesigned site-wide: bordered box + chevron/checkmark → a plain circle (outlined ring for "open"/"empty", filled dot for "taken"). No shape that reads as a clickable control. CSS (`globals.css`) and the shared GSAP `slot()` motion function (`lib/motion/sections.ts`) updated to match the simplified single-element markup. |
| BUG-104 | `Ranking.tsx` — the unlabeled two-bar chart removed entirely; the comparison is already carried by the paragraph copy, the pull-quote, and the two photo plates beside it. |
| BUG-106 | `VideoBand.tsx` — fake play button, mute glyph, and progress bar removed entirely (not redesigned — a non-functioning control is worse than none). |
| BUG-107 | `FooterField.tsx` rewritten from a 44-line procedural field + 5 curves + box to a single quiet radial glow in the brand accent colour. `footerField()` in `lib/motion/sections.ts` left as-is (its per-row/curve queries now just no-op harmlessly) since its fade-in and scroll-linked drift still apply correctly to the glow div itself. |

None of these touch existing content in `src/content/sections.ts` — rule 1 held throughout (two new UI-chrome labels were added for the real mute toggle below, same category as the existing `ui.menu`/`ui.close`, not page copy).

## Design-restoration pass (after being flagged as too empty)

Three of the fixes above removed a mark outright without giving that spot a real replacement, which is not what was asked — the instruction was remove-and-replace-with-something-meaningful, not remove-and-leave-blank. Corrected:

| Where | What was left empty | What replaced it |
|---|---|---|
| `FooterField.tsx` (BUG-107) | A bare radial glow, no real presence | Kept the glow, added the site's own brand mark (`public/brand/favicon.png` — the standalone icon, no wordmark) as one large, faint (7% opacity) watermark. Real brand geometry, solid shapes, not lines. |
| `Ranking.tsx` (BUG-104) | The pull-quote sat alone with the chart's space just gone | Wrapped the same real quote (`s.rule`) in a bordered card (`border border-hairline bg-surface p-8`) — reusing the exact comparison-panel treatment already established in `SeoAeo.tsx`, not a new device. |
| `Markets.tsx` (BUG-102) | The closing statement (`s.b4`) floated with no visual weight | Gave it the same left-accent-border treatment `PullQuote` uses everywhere else on the page — reusing the design system instead of leaving bare text. |
| `VideoBand.tsx` (BUG-106) | Bottom-right corner was just empty after removing the fake controls | The play button and progress bar stay gone (a scrub bar on a looping ambient clip has no job). The mute toggle came back, but real this time: `VideoBand.tsx` now tracks actual `muted` state, the button actually calls `setMuted`, and its `aria-label` (`ui.muteVideo` / `ui.unmuteVideo`, two new UI-chrome strings) actually describes what happens. |

The circle-dot redesign of `Slot.tsx` (BUG-103/BUG-105) was left as-is — it was a like-for-like shape swap, not a removal, so there was no gap to fill there.

## Also touched, but NOT flagged as bugs (for contrast — these are consistent and don't mimic controls)

- The small 56×3px accent "rule" above every section heading (`SectionHeader.tsx:34`, and standalone in `Statement.tsx:18`) — a single, consistent, non-interactive signature mark used identically site-wide. It doesn't resemble any interactive control and isn't positioned next to content it could be mistaken for controlling. Left alone.
- The vertical divider line between the SEO/AEO comparison panels (`SeoAeo.tsx:45-48`) — separates two panels being visually contrasted; its function (a divider) is self-evident from position and context. Left alone.
- The 3-node "question → operations → answer" pipeline diagram in `Understood.tsx:55-101` — more complex, but each node is directly captioned by real sheet copy sitting immediately beneath it (`s.acts`), so unlike the bugs above, this diagram does have adjacent text making its meaning recoverable. Worth a lighter-touch look in a future pass, but not filed as a bug here.
- The route line traced onto the Method plate (`Method.tsx:68-83`) — tied directly to the five numbered, titled stages beside it; not an isolated abstract mark.
- The small accent rules under the Method plate and above the VideoBand heading (`Method.tsx:90-94`, `VideoBand.tsx:128-131`) — same small signature-mark pattern as `SectionHeader`, not a floating diagram.

**Re-swept after BUG-102 needed a second pass** (grepped every `<svg`, `draw-x`, `draw-y`, and `.rule` usage across `src/components/sections`): nothing else matches the confusing-diagram or fake-control pattern. The items above are the full remaining set, and all were re-confirmed to have direct, adjacent textual or functional context.

## Pattern to avoid when this is fixed

Per the instruction driving this report: the fix is not to reintroduce removed captions (that reopens the exact copy-integrity problem the `BUG-002` cleanup was originally solving, and would violate `tasks/rules.md` rule 1 the same way). For each item above, the right fix is one of:
1. **Remove the mark entirely** where it adds no information a visitor needs (candidate: BUG-101, BUG-102).
2. **Replace the mark** with a clearly non-interactive visual treatment that doesn't borrow the shape language of a real control — e.g. a plain colored dot, a subtle background tint, or no boxed/bordered shape at all — so it can't be mistaken for something clickable (candidate: BUG-103, BUG-105).
3. **Redesign as an actual, simple, self-explanatory graphic** rather than an abstract line chart with no legend (candidate: BUG-104) — consistent with the direction already set in `tasks/02-image-video-prompts.md`/`new_img-vid-prompt/prompts.md` (task 02): simple, realistic, immediately understandable over abstract line art.
4. **Delete outright** (candidate: BUG-106) — decorative controls that mimic real ones with zero function are close to a textbook dark-pattern-adjacent UX mistake; there is no version of "fake play button" that is good UX. If video controls are wanted, they should be real (functioning play/pause, mute/unmute) or absent.

## Progress

| Step | Status |
|---|---|
| Site-wide audit for decorative/confusing vector elements | ✅ Done |
| Root-cause analysis (why these exist — traced to prior `BUG-002` copy-removal cleanups) | ✅ Done |
| Each instance catalogued with file:line and why it's confusing | ✅ Done (7 bugs: BUG-101–BUG-107, BUG-107 found after the user flagged the footer specifically) |
| Fix-direction recommendation per bug | ✅ Done |
| Implementation | ✅ Done — all 7 bugs fixed, see "Fixes applied" above |
| Manual browser QA | ⬜ Not done — `node_modules` isn't installed in this environment, no dev server could be run here |
| `npm run verify` | ⬜ Not done — same reason |

**Waiting on:** `npm install && npm run dev` for a visual pass over Intro (hero scroll cue), Markets (closing statement), Business/Questions (slot dots), Ranking (chart removal), the video band (Markets), and the footer glow — then `npm run verify`. Files touched: `Intro.tsx`, `Markets.tsx`, `Slot.tsx`, `Ranking.tsx`, `VideoBand.tsx`, `FooterField.tsx`, `globals.css`, `lib/motion/sections.ts`.
