# Adviciya — Answer Engine Optimisation (AEO) landing page

Single-page Next.js site. Built from `../output/` against the approved design canvas.

## Run

```bash
npm install
cp .env.example .env.local
npm run dev            # http://localhost:3000
```

| Script | What it does |
|---|---|
| `npm run dev` / `build` / `start` | the usual |
| `npm run typecheck` | `tsc --noEmit` — must be clean |
| `npm run lint` | ESLint — must be clean |
| `npm run verify` | images gate + prose gate (R1) + typecheck + lint |
| `npm run check-copy -- http://localhost:3000` | **the content-integrity gate** (server must be running) |
| `npm run check-prose` | R1 — no paragraph over five lines at 60ch |
| `npm run make-art` | regenerates the seven illustrations, deterministically |

## Environment

All three are optional to run, and each has a deliberate behaviour when unset. Nothing is ever faked.

| Variable | If unset |
|---|---|
| `ENQUIRY_WEBHOOK_URL` | `/api/enquiry` returns **503** and the form shows its error state with a mailto fallback. **It never reports success without delivering** (PRD F6). Verified: unset → 503, downstream 500 → 502, healthy → 200 `delivered:true`. |
| `NEXT_PUBLIC_CONTACT_EMAIL` | the footer contact slot renders **nothing** — never an invented address |
| `NEXT_PUBLIC_SITE_URL` | metadata falls back to `https://adviciya.com`. Set before deploying. |

## Where things are

**Copy — `src/content/sections.ts`.** Every word comes from `../prd/content-sheet.md`, **verbatim**.
It may not be rewritten, shortened, paraphrased or merged, and no heading, label, caption or button
text may be invented (PRD §6). Nothing is typed inline in JSX. `npm run check-copy` proves every line
appears exactly once — currently **91 strings, 0 missing, 0 duplicated**.

Three items are still owed by the client and render **verbatim and flagged** (`PendingContent`): the
blank service name, the two bracketed placeholders, and the sentence that appears to be missing a
negation. Never guessed, never corrected.

**Design values — `src/app/globals.css`.** Colours, type, spacing, radius, motion and breakpoints
exist in one place. No raw hex, px or ms elsewhere.

**The four zones.** The page runs dark to light: `zone-0` (the problem) → `zone-1` (the mechanism) →
`zone-2` (the method) → `zone-3` (the enquiry), with 120px gradient bridges between. **Components
never take a `dark` prop** — they read `--fg`, `--fg-muted`, `--fg-subtle`, `--hairline`, `--surface`
and `--accent`, and a section flips them by its zone class. `#961111` is illegible on zone 0 and
`#E4231C` on zone 3, so that indirection is the safety, not a convenience.
`src/lib/constants.ts` throws at build time if the zones ever stop getting lighter down the page.

**Motion — three layers.** CSS scroll-driven (`globals.css`) is primary and runs off the main thread;
GSAP ScrollTrigger (`useScrollDraw`) covers browsers without scroll-timeline, notably Safari; Framer
Motion is not used for scroll at all. Nothing is hidden: reveals finish while an element is still
*entering*, and body copy is never masked — it resolves in tone, legible throughout. Reduced motion
keeps every fade, removes all movement, and renders figures fully drawn.

**Images — `scripts/make-art.mjs`.** The project has exactly one photograph (`hero-loop-poster.jpg`,
a 1280×720 video frame), so the page uses an original drawn illustration system instead: seven
compositions, each depicting its section's mechanism. `npm run verify` fails on any image without
real structure, which is what stops a blank placeholder shipping.

## Replacing a placeholder image

Save the new file at the **same path** with the **same aspect ratio**. Nothing else changes — no
component depends on a specific image (PRD E17).

## Performance notes

Initial JS is **613 KB** across 11 blocking chunks, down from 920 KB. Two libraries are
deliberately kept out of that set:

- **GSAP (317 KB)** loads only where CSS `animation-timeline: view()` is missing — Safari
  today. A dynamic `import()` inside a hook was **not** enough: the bundler still emitted
  it into the initial scripts, so it now lives behind `next/dynamic` in
  `components/ui/GsapDraw.tsx`, rendered by `Draw` only when the feature check fails.
- **Zod + React Hook Form** load with the enquiry form, which sits at the very bottom of a
  long page. `ssr: false` is safe there because the form is chrome, not page copy — every
  word of the sheet is server-rendered elsewhere — and a `<noscript>` block gives a visitor
  without JavaScript a real way to make contact instead of a form that cannot submit.

**Framer Motion was removed entirely.** The CSS scroll-driven layer replaced it, and its
variants file had quietly become dead code.

Images are served AVIF/WebP by `next/image` (`next.config.ts`); the sources stay JPEG.

Security headers — CSP, HSTS, `nosniff`, frame-deny, referrer and permissions policy — are
set in `next.config.ts`. The CSP still needs `'unsafe-inline'` for scripts because the App
Router bootstraps inline; a nonce-based policy needs middleware and is the next step if a
stricter grade is wanted.

## Still open (hand these to the client)

Q1 endpoint · Q2 legal URLs · Q3 socials · Q4 photography · **Q5 the three copy items** ·
Q6 consent notice · Q7 analytics · Q8 contact email. See `../output/BUILD-PLAN.md` §8.
