const wordsPerMinute = 200

/** Whole minutes to read a Markdown body, at least one. Link addresses and tags are not read. */
export function readingMinutes(markdown: string): number {
  const text = markdown.replace(/<[^>]*>/g, ' ').replace(/\]\([^)]*\)/g, ']')
  const words = text.match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu)?.length ?? 0
  return Math.max(1, Math.ceil(words / wordsPerMinute))
}
