# 01 — Project Analysis

Purpose of this document: understand the Adviciya landing page codebase — what it is, how it's built, and the design patterns behind it — before doing any further work on it. Descriptive only; no text/copy is touched (see `rules.md`).

## What the project is

A single-page marketing site for **Adviciya**, an Answer Engine Optimisation (AEO) service. The whole site is one route (`/`) built as a long-form, scroll-driven argument: it walks the visitor from "the problem" (how AI answer engines are replacing search) through the mechanism, the method, and finally an enquiry form. The page is explicitly built to be **fully server-rendered and readable with no JavaScript**, because its own subject matter (machine readability for AI answer engines) demands it practice what it argues — stated directly in the code comment at the top of `src/app/page.tsx`.

## Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16.3.3, App Router |
| UI library | React 19.2.8 / react-dom 19.2.8 |
| Language | TypeScript 5.9.3 |
| Styling | Tailwind CSS v4 (CSS-first `@theme` config, no `tailwind.config.js`) |
| Forms | react-hook-form + zod + @hookform/resolvers (client-only) |
| Animation | GSAP 3.15 (ScrollTrigger) as a fallback layer only; primary animation is native CSS scroll-driven animation. Framer Motion was deliberately removed. |
| Fonts | `next/font/google` — Archivo (display/headings), Manrope (body) |
| Deployment | AWS Amplify (`amplify.yml`) |

No component/UI framework (no MUI, shadcn, etc.) — every component is hand-built.

## Folder structure

```
src/
  app/                  Next.js App Router root
    page.tsx            the entire site — one route, composed of section components
    layout.tsx           <html>/<head> shell, motion-gate inline script, fonts
    globals.css           design tokens (@theme), zone colors, scroll-driven animation CSS
    error.tsx, not-found.tsx
    manifest.ts, robots.ts, sitemap.ts     metadata routes
    api/enquiry/route.ts  POST endpoint — proxies the enquiry form to an external webhook
  components/
    sections/            the 11 page sections (see below)
    common/               chrome: Header, Footer, MobileMenu, NavLink, Button, Container, Grid, Section, SectionHeader, Chevron, ZoneBridge
    ui/                    motion/presentational primitives: Reveal, Draw, GsapDraw, Figure, MediaPlate, Slot, PullQuote, PendingContent, MotionRoot, MotionEngine, HeroArtMarks
  content/
    sections.ts           all page copy, one object per section (s01…)
  lib/
    constants.ts          SECTIONS registry (nav/zone data), CONTACT_EMAIL, SITE_URL
    utils.ts, prose.ts
    motion/                motion tokens, scroll-section registry, splitLines.ts, heroArt.ts
  hooks/
    useActiveSection.ts, useCalmMotion.ts
public/
  brand/, images/ (7 .webp illustrations), video/hero-loop.mp4, PWA icons
scripts/
  check-images.mjs, check-copy.mjs, check-prose.mjs, make-art.mjs, trace-hero-art.mjs
```

Root docs: `README.md` (thorough project doc), `AGENTS.md` (Next.js 16 auto-generated notice), `CLAUDE.md` (points to `AGENTS.md`).

## Design system

- **Tokens live in one place**: `src/app/globals.css`, under Tailwind v4's `@theme { ... }` block — colors, a full type scale (hero/h1/h2/h3/statement/quote/lead/body/small/label/numeral), spacing rhythm (`--spacing-sec`, `--spacing-bridge`), radius, shadows, and easing curves. Convention stated in the file: no raw hex, px, or ms values anywhere else in the codebase.
- **"Four zones" theming**: the page runs dark → light top to bottom (zone 0 black → zone 3 off-white: `#0B0B0A → #1A1817 → #E8E3DC → #FBFAF8`). Components never take a `dark`/`light` prop — they read CSS custom properties (`--fg`, `--fg-muted`, `--fg-subtle`, `--hairline`, `--surface`, `--accent`), and the enclosing `.zone-N` wrapper class flips their values. Transitions between zones are rendered by `ZoneBridge` — 120px gradient bands with no content, inserted directly in `page.tsx` between zone groups, so the shift is felt rather than stepped.
- **Zone order is a build-time invariant**: `src/lib/constants.ts` iterates `SECTIONS` and throws at build time if a later section's zone number is ever lower than the one before it — enforcing that the page can only get lighter as you scroll, never darker.

## Content architecture

- **Single source of truth**: every string of page copy lives in `src/content/sections.ts`, keyed by section id (`s01`, `s02`, … plus a `ui` object for chrome strings like skip-links). Comment header states the copy is transcribed verbatim from `prd/content-sheet.md`, and that no copy should be typed inline in JSX.
- **Enforced, not just conventional**: `npm run check-copy` validates every line of copy against the source sheet exactly once (README reports 91 strings, 0 missing, 0 duplicated).
- **Pending copy handled honestly**: a few fields are flagged `pending: true` where the client still owes final copy; these render through `PendingContent` rather than being guessed or invented.
- **Structured data reuses the same source**: the JSON-LD block in `page.tsx` (Organization / Service / FAQPage schema) pulls its text straight from `sections.sXX.*` fields — no duplicate copy, and only the three headings that are genuinely answered in the copy are marked up as FAQ (a code comment explicitly notes Section 09's four questions are deliberately left unanswered, so marking them as answered would be false structured data).

This is the direct backing for **rule 1** in `rules.md`: the copy pipeline is deliberately locked — sourced from an external content sheet, checked by a script, and reused in structured data — so editing text in place would break that chain of trust.

## Motion / animation architecture

Three layers, in priority order:
1. **CSS scroll-driven animation** (primary) — defined in `globals.css`, using the native `animation-timeline: view()` API.
2. **GSAP ScrollTrigger** (fallback only) — loaded via `next/dynamic`, only for browsers that lack scroll-driven animation support (chiefly Safari), through `GsapDraw.tsx` / `MotionRoot.tsx`.
3. No Framer Motion — removed by deliberate choice (per README).

A blocking inline `<script>` in `layout.tsx`'s `<head>` sets `data-motion="ready"` or `"calm"` on `<html>` before first paint, based on `prefers-reduced-motion`, gating every CSS animation's start state. A `<noscript>` fallback forces everything visible if JS is unavailable — consistent with the "readable without JavaScript" requirement.

## Section-by-section map (render order, from `src/app/page.tsx`)

| # | id | Component | Zone | In header nav |
|---|---|---|---|---|
| 1 | intro | `Intro.tsx` | 0 | no |
| 2 | statement | `Statement.tsx` | 0 | no |
| 3 | seo-aeo | `SeoAeo.tsx` | 0 | yes |
| 4 | understood | `Understood.tsx` | 0 | yes |
| — | *(ZoneBridge 0→1)* | | | |
| 5 | markets | `Markets.tsx` | 1 | yes |
| 6 | method | `Method.tsx` | 1 | yes |
| — | *(ZoneBridge 1→2)* | | | |
| 7 | business | `Business.tsx` | 2 | no |
| 8 | ranking | `Ranking.tsx` | 2 | no |
| 9 | now | `Now.tsx` | 2 | yes |
| — | *(ZoneBridge 2→3)* | | | |
| 10 | questions | `Questions.tsx` | 3 | no |
| 11 | enquiry | `Enquiry.tsx` (+ `EnquiryForm.tsx`, `EnquirySlot.tsx`) | 3 | no |

`Markets`/`Ranking` etc. also make use of shared primitives like `VideoBand.tsx` (video sections) and the `ui/` motion components.

The `SECTIONS` array in `src/lib/constants.ts` is the single registry driving this list, the header nav, the mobile menu, the footer, and scroll-spy (`useActiveSection.ts`) — there is no second list to keep in sync.

## Other notable conventions

- **Server-first rendering**: almost everything is a server component. The only client-rendered piece is the enquiry form (`ssr:false`), which still ships a `<noscript>` fallback.
- **Enquiry flow**: `EnquiryForm.tsx` (react-hook-form + zod validation) posts to `src/app/api/enquiry/route.ts`, which proxies to an external `ENQUIRY_WEBHOOK_URL` — returns 503 if that env var is unset, 502 on downstream failure.
- **No invented contact info**: `CONTACT_EMAIL` in `constants.ts` defaults to an empty string if the env var isn't set, rather than falling back to a placeholder address — the footer contact slot simply renders nothing in that case.
- **Performance budget is tracked explicitly**: README documents a 613KB JS budget.
- **`npm run verify`** composite script chains image checks, prose checks, typecheck, and lint — the project's own gate for "is this safe to ship."

## Takeaway for future tasks

This codebase already has strong guardrails around exactly the thing rule 1 protects (copy integrity) and around visual consistency (zone theming, centralized tokens). Any future work here should route through the existing patterns — `SECTIONS`, `sections.ts`, the `@theme` tokens, the zone system — rather than introducing parallel ones, and should run `npm run verify` before considering a change done.
