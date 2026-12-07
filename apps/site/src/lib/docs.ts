/** The documentation's reading order: by `order`, then by title. */
export function inReadingOrder<E extends { data: { order: number; title: string } }>(
  entries: readonly E[],
): E[] {
  return entries.toSorted(
    (a, b) => a.data.order - b.data.order || a.data.title.localeCompare(b.data.title, 'en'),
  )
}

/** The pages before and after one in a list already in reading order. */
export function neighbours<E extends { id: string }>(
  ordered: readonly E[],
  id: string,
): { previous: E | undefined; next: E | undefined } {
  const at = ordered.findIndex((entry) => entry.id === id)
  if (at === -1) return { previous: undefined, next: undefined }
  return { previous: ordered[at - 1], next: ordered[at + 1] }
}

/** The search page's address, and the entry id no documentation page may take. */
export const searchId = 'search'
export const searchPath = `/docs/${searchId}`
