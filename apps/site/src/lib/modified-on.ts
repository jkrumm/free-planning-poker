/** When /data last changed: its entry's own date, or the day its figures were computed if that is later. */
export function modifiedOn(entry: Date, generatedOn: string): Date {
  return new Date(Math.max(entry.getTime(), Date.parse(`${generatedOn}T00:00:00Z`)))
}
