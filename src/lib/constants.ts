/**
 * The ten sections. Drives nav, menu, footer and scroll-spy. No second list exists.
 * `navLabel` is UI chrome, flagged for sign-off (BUILD-PLAN §8 Q9).
 *
 * R9 (task 03) — the page no longer only lightens. It runs SELECTIVE black/white
 * chunks: the hero opens on zone 0 (black) and every later chunk alternates against
 * the one before it, so the client sees "black, then white, then black" rather than
 * one dark half followed by one light half. Zone 0 = black chunk, zone 3 = white
 * chunk — only the two extremes are used for a chunk flip, so every transition is a
 * full, deliberate black<->white change rather than a muddy in-between shade.
 */
export const SECTIONS = [
  { id: 'intro', navLabel: 'Overview', zone: 0, inHeaderNav: false },
  { id: 'statement', navLabel: 'What we do', zone: 0, inHeaderNav: false },
  { id: 'seo-aeo', navLabel: 'SEO vs AEO', zone: 0, inHeaderNav: true },
  { id: 'understood', navLabel: 'What AI sees', zone: 0, inHeaderNav: true },
  { id: 'markets', navLabel: 'Markets', zone: 3, inHeaderNav: true },
  { id: 'method', navLabel: 'How we work', zone: 3, inHeaderNav: true },
  { id: 'business', navLabel: 'Your business', zone: 0, inHeaderNav: false },
  { id: 'ranking', navLabel: 'Already ranking', zone: 0, inHeaderNav: false },
  { id: 'now', navLabel: 'Why now', zone: 0, inHeaderNav: true },
  { id: 'questions', navLabel: 'The questions', zone: 3, inHeaderNav: false },
  { id: 'enquiry', navLabel: 'Enquire', zone: 3, inHeaderNav: false },
] as const

export type SectionEntry = (typeof SECTIONS)[number]
export type Zone = 0 | 1 | 2 | 3

/** The ground colour each zone paints, shared by every `ZoneBridge` (no duplicated hex). */
export const ZONE_GROUND: Record<Zone, string> = {
  0: '#0B0B0A',
  1: '#1A1817',
  2: '#E8E3DC',
  3: '#FBFAF8',
}

/**
 * R9 gate (task 03 revision) — the hero must open black, and every section still
 * declares a real Zone (0-3) rather than inventing a ground. What is no longer
 * enforced is monotonic lightening: chunks may alternate. This throws at build time
 * only for the one rule that still matters — the first section is not zone 0.
 */
if (SECTIONS[0]!.zone !== 0) {
  throw new Error(
    `Hero zone violated: "${SECTIONS[0]!.id}" must be zone 0 (black) — see tasks/03-selective-theming.md.`,
  )
}

export const HEADER_NAV = SECTIONS.filter((s) => s.inHeaderNav)

/** Unset means the footer contact slot renders nothing — never an invented address. */
export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? ''
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://adviciya.com'
