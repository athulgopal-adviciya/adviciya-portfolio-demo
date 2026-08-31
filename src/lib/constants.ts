/**
 * The ten sections. Drives nav, menu, footer and scroll-spy. No second list exists.
 * `navLabel` is UI chrome, flagged for sign-off (BUILD-PLAN §8 Q9).
 */
export const SECTIONS = [
  { id: 'intro', navLabel: 'Overview', zone: 0, inHeaderNav: false },
  { id: 'statement', navLabel: 'What we do', zone: 0, inHeaderNav: false },
  { id: 'seo-aeo', navLabel: 'SEO vs AEO', zone: 0, inHeaderNav: true },
  { id: 'understood', navLabel: 'What AI sees', zone: 0, inHeaderNav: true },
  { id: 'markets', navLabel: 'Markets', zone: 1, inHeaderNav: true },
  { id: 'method', navLabel: 'How we work', zone: 1, inHeaderNav: true },
  { id: 'business', navLabel: 'Your business', zone: 2, inHeaderNav: false },
  { id: 'ranking', navLabel: 'Already ranking', zone: 2, inHeaderNav: false },
  { id: 'now', navLabel: 'Why now', zone: 2, inHeaderNav: true },
  { id: 'questions', navLabel: 'The questions', zone: 3, inHeaderNav: false },
  { id: 'enquiry', navLabel: 'Enquire', zone: 3, inHeaderNav: false },
] as const

export type SectionEntry = (typeof SECTIONS)[number]
export type Zone = 0 | 1 | 2 | 3

/**
 * R9 gate — the page runs dark to light and a section never picks its own ground.
 * This throws at build time if the order is ever broken.
 */
for (let i = 1; i < SECTIONS.length; i++) {
  const prev = SECTIONS[i - 1]!
  const cur = SECTIONS[i]!
  if (cur.zone < prev.zone) {
    throw new Error(
      `Zone order violated: "${cur.id}" (zone ${cur.zone}) follows "${prev.id}" (zone ${prev.zone}). ` +
        'The page must get lighter down the page — see BUILD-PLAN R9.',
    )
  }
}

export const HEADER_NAV = SECTIONS.filter((s) => s.inHeaderNav)

/** Unset means the footer contact slot renders nothing — never an invented address. */
export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? ''
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://adviciya.com'
