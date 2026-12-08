/**
 * The parts of a round the first seat never draws: the votes after the reveal and, 20 s into a round, who is missing.
 * They are chunks of their own (scripts/budget.ts, what loads to the first seat).
 */
import { deferred } from '../../shell/deferred.tsx'

export const TableResult = deferred(() => import('./table-result.tsx'), 'TableResult')
export const MissingSeats = deferred(() => import('./missing-seats.tsx'), 'MissingSeats')
