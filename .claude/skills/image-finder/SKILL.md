---
name: image-finder
description: Find topic-relevant, freely-licensed stock photo URLs (Pexels) to use as an <Image>/<MediaPlate> src or CSS background in this site. Use whenever a task asks to find, source, swap, or replace a section's photo with a stock/free image, rather than guessing a URL or picking one from memory.
---

# Image Finder

Sources a real, working, freely-licensed photo URL for a specific section of the
Adviciya AEO landing page, matched to that section's topic and mood.

## Why this exists

Image URLs must never be invented or recalled from memory — a plausible-looking
`images.pexels.com/photos/…` URL that wasn't actually looked up is very likely a
404 or the wrong photo. Every URL that ends up in the codebase must have been
resolved through a real search-and-fetch pass in the current session.

## Steps

1. **State the brief.** Before searching, write down: which section the image is
   for, the section's heading/topic, the mood (dark/moody vs. bright/optimistic —
   check the section's `zone` in `src/lib/motion/tokens.ts` / the component's
   `zone` prop), and the aspect ratio the layout needs (check the `<MediaPlate
   ratio="…">` prop at the call site — this site commonly uses `21 / 9` desktop /
   `16 / 9` mobile plates).

2. **Search.** Use `WebSearch` scoped to Pexels, e.g.
   `query: "<topic keywords> site:pexels.com"`, or search
   `https://www.pexels.com/search/<url-encoded query>/` directly with `WebFetch`.
   Prefer abstract/conceptual photography (network lines, data, search interfaces,
   city skylines for "global reach", clocks/hourglasses for urgency) over literal
   stock-photo clichés (people pointing at laptops, handshakes) — this site's
   existing art direction is abstract/architectural, not corporate-cliché.

3. **Resolve a real CDN URL.** A Pexels photo page
   (`pexels.com/photo/<slug>-<id>/`) is not a usable image src. `WebFetch` the
   photo page and pull the actual `images.pexels.com/photos/<id>/<filename>.jpeg`
   URL from it (or construct it from the numeric photo ID using Pexels' standard
   `?auto=compress&cs=tinysrgb&w=<width>` pattern) — never hand back the page URL.

4. **Verify it resolves.** `WebFetch` the final image URL itself (or the photo
   page containing it) to confirm it's live before using it — don't trust a
   constructed URL blindly.

5. **Report back**: the direct image URL, the photographer's name (Pexels
   requires no attribution legally, but crediting is good practice and worth
   noting to the user), and a one-line alt-text suggestion grounded in what the
   photo actually shows (not the section's marketing copy).

## Non-goals

- Do not use this skill to pick placeholder/lorem-picsum images — the brief
  always ties back to a real section topic.
- Do not download the file into `/public` unless the user asks for that
  specifically — a direct hotlinked URL is the default output of this skill.
