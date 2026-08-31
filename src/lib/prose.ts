/**
 * Splits an approved sentence-run into blocks at sentence boundaries, for R1
 * (no paragraph over five lines).
 *
 * PRD §6 forbids rewriting, shortening, paraphrasing or merging the copy — it does
 * NOT forbid re-grouping it; the sheet explicitly may be "re-read, re-grouped,
 * re-ordered and re-structured". This changes no character: joining the returned
 * parts reproduces the input exactly, which the content-integrity gate verifies.
 */
export function splitAfterSentence(text: string, afterNth: number): [string, string] {
  let seen = 0
  for (let i = 0; i < text.length - 1; i++) {
    if (text[i] === '.' && text[i + 1] === ' ') {
      seen++
      if (seen === afterNth) return [text.slice(0, i + 1), text.slice(i + 2)]
    }
  }
  return [text, '']
}
