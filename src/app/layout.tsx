import type { Metadata, Viewport } from 'next'
import { Archivo, Manrope } from 'next/font/google'
import './globals.css'

import { Header } from '@/components/common/Header'
import { Footer } from '@/components/common/Footer'
import { MotionRoot } from '@/components/ui/MotionRoot'
import { ui } from '@/content/sections'
import { SITE_URL } from '@/lib/constants'

/**
 * Two families, the limit (kit/09 §C).
 *   Archivo — display. Ours. Headlines only; never a paragraph.
 *   Manrope — text. The one thing carried over from Adviciya. Everything read as
 *             language; never a headline.
 */
const archivo = Archivo({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-archivo',
  weight: ['500', '600', '700'],
})

const manrope = Manrope({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-manrope',
  weight: ['300', '400', '500', '600'],
})

const description =
  'Your customers are asking AI, not searching. Adviciya’s Answer Engine Optimisation builds the digital authority, content structure and search visibility a brand needs to become the answer.'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'Answer Engine Optimisation (AEO) — Adviciya',
  description,
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    url: '/',
    siteName: 'Adviciya',
    title: 'Answer Engine Optimisation (AEO) — Adviciya',
    description,
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Answer Engine Optimisation (AEO) — Adviciya',
    description,
  },
  robots: { index: true, follow: true },
}

export const viewport: Viewport = {
  themeColor: '#0B0B0A',
  colorScheme: 'dark light',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // suppressHydrationWarning: the inline <head> script below writes `data-motion` on
    // this element before React hydrates, which is the whole point — the attribute must
    // exist at first paint. React would otherwise flag the SSR/client attribute mismatch.
    // Scoped to <html> only; it does not suppress anything inside the tree.
    <html lang="en" className={`${archivo.variable} ${manrope.variable}`} suppressHydrationWarning>
      <head>
        {/*
          THE MOTION GATE. ~120 bytes, no network, runs before first paint.

          `html[data-motion="ready"]` is the ONLY selector allowed to set a hidden start
          state anywhere in this codebase (globals.css §01 hero). No JavaScript means the
          attribute is never written, no rule matches, and the hero renders complete and
          readable — which is why the try/catch falls back to 'calm' rather than 'ready'.
          Every failure path lands on content visible.

          It must stay inline and blocking: deferring it would paint an un-animated hero
          first and then animate it, which is worse than not animating at all.
        */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{document.documentElement.dataset.motion=matchMedia('(prefers-reduced-motion: reduce)').matches?'calm':'ready'}catch(e){document.documentElement.dataset.motion='calm'}",
          }}
        />
        {/*
          Belt-and-braces for a visitor with scripting disabled. A page whose entire
          argument is machine readability must never render blank without scripts.
          `[data-mask]` / `[data-mask-line]` are added by lib/motion/splitLines.ts.
        */}
        <noscript>
          <style>{`.wipe,.zoom,.spread>*,[data-draw],[data-mask],[data-mask-line],[data-bridge-ext]{opacity:1!important;transform:none!important;clip-path:none!important;stroke-dasharray:none!important;stroke-dashoffset:0!important}`}</style>
        </noscript>
        {/*
          Guards the skip-link (first element in <body>, solid red) against a flash of
          unstyled content: on a hard refresh the raw HTML can paint before the external
          Tailwind stylesheet attaches its `.sr-only-focusable:not(:focus)` clip rule
          (globals.css), so the red link briefly renders full-size top-left. Inlining the
          same clip rule here makes it present at first paint regardless of stylesheet
          timing. Kept in sync with the `.sr-only-focusable` rule in globals.css.
        */}
        <style>{`.sr-only-focusable:not(:focus):not(:focus-within){position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}`}</style>
      </head>
      <body>
        <a
          href="#main"
          className="sr-only-focusable absolute left-4 top-4 z-70 rounded-sm bg-red px-5 py-3 font-text text-label uppercase text-red-contrast"
        >
          {ui.skip}
        </a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
        {/* The single GSAP boundary. Loads after LCP, never under reduced motion, and
            attaches to sections by selector so every section stays a server component. */}
        <MotionRoot />
      </body>
    </html>
  )
}
