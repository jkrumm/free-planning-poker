/**
 * The siblings an entry links: the ones after it in the section's list (newest first), around its end. So every entry of a
 * section with two or more is linked by another one, where "the newest three" would leave every older entry an orphan.
 */
export function siblingsOf<E extends { id: string }>(
  entries: readonly E[],
  id: string,
  limit = 3,
): E[] {
  const at = entries.findIndex((entry) => entry.id === id)
  if (at === -1) return []
  return [...entries.slice(at + 1), ...entries.slice(0, at)].slice(0, limit)
}
