/**
 * LINE SPLITTER — wraps each visual line of an element in a mask.
 *
 * GSAP's SplitText is a paid plugin and is not used. This measures real line boxes with
 * `Range.getClientRects()`, groups words by their vertical position, and rebuilds the
 * element as one mask per line:
 *
 *     <span data-mask>            overflow: hidden   <- never moves, never animated
 *       <span data-mask-line>     translateY(N)      <- the only thing that moves
 *
 * Three rules this file exists to enforce (00-MOTION-SYSTEM.md §6):
 *
 *  1. ZERO CLS. The mask inherits line-height from the parent and adds no box. The
 *     `padding-bottom / margin-bottom` pair is net zero and exists only so descenders
 *     (g, y, p, Q) are not clipped by `overflow: hidden` — the single most common
 *     visual defect in masked type.
 *  2. The original text is restored verbatim on teardown, so `aria-labelledby` on every
 *     <Section> keeps resolving and the copy contract in content/sections.ts is never
 *     altered in the DOM.
 *  3. Measure AFTER fonts load. Archivo and Manrope both use `display: 'swap'`, so
 *     splitting before the swap measures the fallback's line boxes and produces breaks
 *     that jump the moment the real font arrives.
 */

export type SplitResult = {
  /** One element per visual line — the inner, movable half of each mask. */
  lines: HTMLElement[]
  /** Puts the original text node back exactly as it was. */
  restore: () => void
}

const EMPTY: SplitResult = { lines: [], restore: () => {} }

/**
 * Split `el` into per-line masks.
 *
 * Only elements whose entire content is a single text node are split. Anything richer —
 * Markets' <em>, the pending-copy spans, a paragraph with a <Chevron> in it — is left
 * alone and reported as a single line, because re-parenting inline markup would risk
 * altering rendered copy. Callers get a usable `lines` array either way.
 */
export function splitLines(el: HTMLElement): SplitResult {
  const node = el.firstChild

  const isSingleTextNode =
    el.childNodes.length === 1 && node != null && node.nodeType === Node.TEXT_NODE

  if (!isSingleTextNode) {
    // Not splittable. Treat the element as one line so callers need no special case.
    return { lines: [el], restore: () => {} }
  }

  const text = node.textContent ?? ''
  if (text.trim() === '') return EMPTY

  // --- measure -------------------------------------------------------------
  // One read pass. Walk word boundaries, ask the Range where each word painted,
  // and group by the top edge of its rect.
  const range = document.createRange()
  const words: { text: string; top: number }[] = []

  let cursor = 0
  while (cursor < text.length) {
    // consume any run of whitespace onto the previous word so spacing survives
    let end = cursor
    while (end < text.length && !/\s/.test(text[end]!)) end++
    while (end < text.length && /\s/.test(text[end]!)) end++

    range.setStart(node, cursor)
    range.setEnd(node, end)
    const rect = range.getClientRects()[0]

    if (rect) words.push({ text: text.slice(cursor, end), top: Math.round(rect.top) })
    else if (words.length > 0) words[words.length - 1]!.text += text.slice(cursor, end)

    cursor = end
  }

  range.detach?.()
  if (words.length === 0) return EMPTY

  // group consecutive words sharing a top edge (1px tolerance for subpixel layout)
  const grouped: string[] = []
  let currentTop = words[0]!.top
  let current = ''
  for (const word of words) {
    if (Math.abs(word.top - currentTop) > 1) {
      grouped.push(current)
      current = ''
      currentTop = word.top
    }
    current += word.text
  }
  grouped.push(current)

  // --- write ---------------------------------------------------------------
  // One write pass, built off-document so the element reflows exactly once.
  const fragment = document.createDocumentFragment()
  const lines: HTMLElement[] = []

  /**
   * `text-indent` is INHERITED, and it applies to the first line of every block. Splitting
   * turns each line into its own block, so `.hang`'s -0.42em stopped hanging just the
   * opening quote and started pulling EVERY line left into its own mask — clipping the
   * first letter of lines 2 and 3 ("exactly", "Adviciya", "my", "ranks").
   *
   * So: zero it on every mask, and put it back on the first one only. That first mask also
   * needs horizontal room, or `overflow: hidden` would clip the very character the hang
   * exists to let overhang. The padding/margin pair is net zero, like the descender fix.
   */
  const indent = parseFloat(getComputedStyle(el).textIndent) || 0

  grouped.forEach((line, i) => {
    const mask = document.createElement('span')
    mask.dataset.mask = ''
    mask.style.display = 'block'
    mask.style.overflow = 'hidden'
    // net-zero: buys room for descenders without changing the measured height
    mask.style.paddingBottom = '0.14em'
    mask.style.marginBottom = '-0.14em'
    mask.style.textIndent = '0'

    if (i === 0 && indent !== 0) {
      mask.style.textIndent = `${indent}px`
      if (indent < 0) {
        mask.style.paddingLeft = `${-indent}px`
        mask.style.marginLeft = `${indent}px`
      }
    }

    const inner = document.createElement('span')
    inner.dataset.maskLine = ''
    inner.style.display = 'block'
    inner.style.willChange = 'transform'
    inner.textContent = line

    mask.appendChild(inner)
    fragment.appendChild(mask)
    lines.push(inner)
  })

  el.replaceChildren(fragment)

  return {
    lines,
    restore: () => {
      el.replaceChildren(document.createTextNode(text))
    },
  }
}

/**
 * Split several elements and hand back one combined restore.
 *
 * Each element still measures then writes independently — the elements are in different
 * stacking positions, so a shared read pass would be invalidated by the first write
 * anyway. Total cost is ~0.5ms for the handful of headings the page splits.
 */
export function splitAll(els: HTMLElement[]): SplitResult {
  const results = els.map(splitLines)
  return {
    lines: results.flatMap((r) => r.lines),
    restore: () => results.forEach((r) => r.restore()),
  }
}
