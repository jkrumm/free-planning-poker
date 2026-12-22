/**
 * The parts of a round the first seat never draws: the votes after the reveal, 20 s into a round who is missing, and the
 * field that edits the topic.
 * They are chunks of their own (scripts/budget.ts, what loads to the first seat).
 */
import { deferred } from '../../shell/deferred.tsx'

export const TableResult = deferred(() => import('./table-result.tsx'), 'TableResult')
export const TitleField = deferred(() => import('./title-field.tsx'), 'TitleField')
export const MissingSeats = deferred(() => import('./missing-seats.tsx'), 'MissingSeats')
