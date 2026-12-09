/** A point in time `ms` after `when`. */
export const after = (when: Date, ms: number): Date => new Date(when.getTime() + ms)

/** The `Date` of a clock reading in epoch milliseconds, or of an ISO timestamp. */
export const toDate = (when: number | string): Date => new Date(when)
