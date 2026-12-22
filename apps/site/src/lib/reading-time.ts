const wordsPerMinute = 200
/** Chinese puts no space between words, so its characters are counted, not words. */
const hanPerMinute = 400

/** Whole minutes to read a Markdown body, at least one. Link addresses and tags are not read. */
export function readingMinutes(markdown: string): number {
  const text = markdown.replace(/<[^>]*>/g, ' ').replace(/\]\([^)]*\)/g, ']')
  const han = text.match(/\p{Script=Han}/gu)?.length ?? 0
  const rest = text.replace(/\p{Script=Han}/gu, ' ')
  const words = rest.match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu)?.length ?? 0
  return Math.max(1, Math.ceil(words / wordsPerMinute + han / hanPerMinute))
}
