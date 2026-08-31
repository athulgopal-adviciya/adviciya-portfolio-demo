import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/constants'

/**
 * This page argues for AI discoverability, so it must be crawlable by search
 * engines and answer engines alike. Nothing is disallowed except the form endpoint.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: '/api/' }],
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}
