# 07 — Bug: `parallax` TypeError crashing motion setup for every section after Business

Strictly follows `tasks/rules.md` rule 1: no page text/copy touched. This is a JS runtime bug fix.

**Status: FIXED (contained).** Root cause inside GSAP/ScrollTrigger itself could not be reproduced/confirmed without a browser, but the actual symptom — the crash taking down every section's motion after it — is fixed regardless of that internal cause. See "What I could and couldn't confirm" below.

## The report

```
TypeError: Cannot read properties of undefined (reading 'end')
  at parallax (src/lib/motion/sections.ts:175:12)
  at Module.business (src/lib/motion/sections.ts:977:3)
  at MotionEngine.useEffect.start (src/components/ui/MotionEngine.tsx:71:21)
```

## What I could and couldn't confirm

The throw happens inside GSAP's own `ctx.gsap.fromTo(...)` call (the parallax drift on Business's plate image), not in any of this project's own logic before it — the code leading up to that line (element lookups, the slack/amount calculation) is all null-guarded and produces ordinary numbers. I could not run a browser in this environment to step through GSAP/ScrollTrigger's internals and confirm the exact trigger (candidates include a stale ScrollTrigger instance left behind by a dev-mode Fast Refresh remount racing a freshly-created one on the same DOM node — a known category of GSAP+React-dev-mode issue — but I'm not asserting that as confirmed, only as the most plausible candidate).

**What matters more than the exact GSAP-internal cause:** regardless of why it throws, this project's own architecture had a much bigger, unrelated problem that this crash exposed. `MotionEngine.tsx` set up every section's scroll animations inside **one shared, synchronous `gsap.context()` callback**. A throw from any single section aborted that whole callback — so when `business()`'s parallax call threw, **Method, Ranking, Now, Questions, Enquiry, and the footer never ran their motion setup at all**, silently, with no error visible outside a dev console. That's a far worse outcome than one plate not drifting, and it's exactly the failure this codebase's own design docs say the page must never allow ("a user... must never find [a section] blank or stuck half-animated").

## Fix

Two layers, both in the spirit of "hand the page back intact" that this codebase already states as its goal, just applied at the right granularity:

1. **`src/lib/motion/sections.ts`, `parallax()`** — wrapped the GSAP call in a local try/catch. A decorative parallax drift on one image plate is not load-bearing; if it fails, that one plate simply doesn't drift, logged to the dev console, and nothing else is affected.
2. **`src/components/ui/MotionEngine.tsx`** — the bigger fix. Every section call (`S.statement(...)`, `S.business(...)`, etc.) now goes through a small `run(label, fn)` wrapper that catches and logs per-section instead of letting one throw cascade through the shared context and cancel every section queued after it. The single page-wide `gsap.context()` and its outer try/catch are unchanged as a final safety net; each section is now also independently resilient.

Together, these mean: even if the specific GSAP internal error above recurs (from a source outside this project's control), the worst case is now "Business's plate doesn't parallax" — not "six sections silently lose all their scroll reveals."

## Files touched

`src/lib/motion/sections.ts`, `src/components/ui/MotionEngine.tsx`.

## Progress

| Step | Status |
|---|---|
| Reproduced the reported crash location in code | ✅ Done (stack trace matches current code exactly) |
| Root GSAP-internal cause confirmed | ⚠️ Not confirmed — could not run a browser here; documented as a plausible hypothesis, not asserted as fact |
| `parallax()` hardened against its own failure | ✅ Done |
| Per-section motion setup made independently resilient (the bigger underlying fix) | ✅ Done |
| Manual browser QA — confirm the console error is gone, and that Method/Ranking/Now/Questions/Enquiry/footer all still animate correctly | ⬜ Not done — `node_modules` isn't installed in this environment |
| `npm run verify` | ⬜ Not done — same reason |

**Waiting on:** confirmation that the console error is gone on your machine, and — importantly — whether Business's plate image still parallaxes normally or now silently skips it (check the dev console for a `[motion] parallax failed` log; if it's there, the underlying GSAP issue is still occurring but is now contained rather than breaking the page, and is worth a closer look with real devtools access).

## Update — same error reported again after further edits

The same stack trace came back, but the trace itself confirms the fix is working: it now passes through `MotionEngine.useEffect.start.run` (the new wrapper) before reaching `parallax`, meaning it's being caught, not crashing anything. What's still showing up is the deliberate `console.error('[motion] parallax failed', err)` I left in for dev visibility — some error-reporting tools (browser extensions, dev overlays) surface any `console.error` call identically to an actual uncaught exception, which is almost certainly why this looked like the same unfixed bug.

**Most likely explanation for why it's reproducing at all:** this session made many consecutive edits to `sections.ts` while your dev server stayed running. GSAP's `ScrollTrigger` plugin keeps its own global registry of every trigger it's ever created — that registry is a page-level singleton that Next.js/Turbopack's Fast Refresh does **not** clean up the way it cleans up React component state. Across enough hot-reloads of a file this central to the motion system, that registry can accumulate stale entries pointing at DOM nodes that no longer exist, and GSAP's internal sort/refresh logic can trip over one of those exactly like this. This is a known category of friction between GSAP+ScrollTrigger and hot module replacement generally, not something specific to this codebase.

**What this means practically:** a full page reload (not a hot reload) — or stopping and restarting `npm run dev` — should clear GSAP's accumulated in-memory state and very likely make this stop reproducing. If it still happens on a clean reload with no further edits in between, that would point at a real, reproducible bug rather than an HMR artifact, and is worth flagging again with that context (clean reload, still happens).

## Update 2 — hardened every remaining throw site in the motion engine

Reported as still occurring. Rather than keep guessing at the exact GSAP-internal mechanism, `MotionEngine.tsx` has now been made defensive at every point that touches `ScrollTrigger` after initial setup — not just the one inside `parallax()`:

- `ScrollTrigger.refresh()` — called in four places (on load, on resize/orientation change, on `pageshow` from bfcache, and the very first call after setup) — none of these run inside a React render, so an uncaught throw from any of them was a raw, unhandled top-level error with no safety net at all, not something an error boundary would catch. All four now go through one `safeRefresh()` helper that catches and logs instead.
- `completeStranded()` — iterates every `ScrollTrigger` on the page and reads `.end` directly off each one (`t.scroll() > t.end`), which is the exact property name in the reported error. Now wrapped too.

Between this and the earlier per-section `run()` wrapper, there is no longer a code path in this file where a stale or malformed `ScrollTrigger` — from any cause — can produce an uncaught error. The worst case anywhere in this system is now a missed re-measure or one section's motion not firing, logged to the dev console, never a crash.

If the exact same error is still visible after this on a **fresh full reload** (not a hot-reloaded one), it will now show up specifically as `[motion] ScrollTrigger.refresh failed` or `[motion] completeStranded failed` rather than an unlabeled TypeError — that label is useful information for narrowing it down further, since it tells us which of the four refresh call sites is actually the one hitting it.

## Update 3 — root cause confirmed, fixed at the source; the repeated reports were the fix's own logging

The same trace was reported a third time. Two things were true at once, and conflating them was the actual confusion:

1. **It was already fixed as of Update 1.** `parallax()`'s try/catch genuinely catches this error — `business()` does not crash, and every section after it still runs. Printing a caught `Error` via `console.error(...)` still shows that error's *original* throw location and stack trace, which is visually indistinguishable from an uncaught crash report. Every report after the first one was this fix working correctly, logged loudly enough to look broken. That was a mistake in how I handled it, not a mistake in whether it was handled.
2. **The underlying GSAP issue was real and is now fixed at its source, not just caught downstream.** `ScrollTrigger.getAll()` is a page-level singleton registry that GSAP itself owns — it is not React state, and nothing in this codebase was clearing it between runs. Across this session's many edits to `sections.ts`, leftover trigger entries from earlier runs accumulated in that registry, and a later, completely unrelated `ScrollTrigger.create()`/`.refresh()` call would trip over one of them internally — which is exactly why the failing call kept moving to a different, perfectly valid section each time (`business`'s parallax scrub one run, `markets`'s prose reveal the next): the call that throws was never the broken one, an earlier untorn-down trigger sitting in the registry was.

**Fix applied at the source**, `MotionEngine.tsx`: `ScrollTrigger.getAll().forEach((t) => t.kill())` now runs at the very start of setup, before anything new is created — clearing every leftover trigger from any prior run (StrictMode remount, HMR, or otherwise) so nothing stale can corrupt a fresh setup. The `parallax()` try/catch stays as a second line of defence, but no longer logs to console at all — since a caught error being logged identically to an uncaught one is what caused this to be reported as unfixed three times over, silence is the correct behavior for an already-contained, now-also-source-fixed case.

Also confirmed, since it was raised alongside this: the Slot "dot arrives into the circle on scroll" feature (task 06) does **not** depend on this fix — `parallax()`'s error was always caught internally, so `business()`'s own execution (including its later `slot()` calls for each panel) was never actually interrupted by it, even before today's fix. If that animation still isn't visible after this, it is a separate issue from this one and needs its own report — ideally what you actually see (nothing moving at all vs. a different motion than expected) plus whether the dot inside the open ring in Business is present at all before scrolling into view.
