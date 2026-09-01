'use client'

import Image from 'next/image'
import { cn } from '@/lib/utils'

/**
 * One media treatment site-wide: no radius, a hairline frame, one warm grade, grain.
 *
 * Scroll-linked by default (PRD E9) via the `.pl` class — the FRAME is fixed and
 * only the inner image drifts, so this contributes nothing to CLS.
 * `parallax={false}` opts out; used for the hero's LCP plate.
 *
 * PRD E17: a plate is a fixed ratio plus a declared focal point. Replacing the file
 * at `src` is the entire swap procedure — no layout depends on a specific image.
 */
export function MediaPlate({
  src,
  alt,
  ratio = '4 / 3',
  focal = '50% 50%',
  sizes = '(max-width: 1023px) 100vw, 50vw',
  priority = false,
  parallax = true,
  unoptimized = false,
  className,
}: {
  src: string
  alt: string
  ratio?: string
  focal?: string
  sizes?: string
  priority?: boolean
  parallax?: boolean
  // Skips Next's image pipeline (resize/recompress via sharp) and serves the file
  // as-is. For a source that's already sized and compressed correctly, that resize
  // pass can be a net loss of clarity — this opts a specific plate out of it.
  unoptimized?: boolean
  className?: string
}) {
  return (
    <div
      className={cn('media-frame grain zoom', parallax && 'pl', className)}
      style={{ aspectRatio: ratio }}
    >
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        unoptimized={unoptimized}
        className="object-cover"
        // The parallax oversize CANNOT be set here: `next/image` throws on `style.height`
        // alongside `fill`. It lives in globals.css as `.pl img { height: 122% !important }`
        // — an author !important is the one thing that outranks the inline `height:100%`
        // that `fill` writes. See the note there.
        style={{ objectPosition: focal }}
      />
    </div>
  )
}
