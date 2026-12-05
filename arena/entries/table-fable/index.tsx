/**
 * table-fable: a quiet card table. An oval of flat felt in a wooden rail, name plates on the rail, plain cards dealt face down
 * and turned in one wave, and beside the table the result as a data table that builds with the wave.
 */
import type { Entry } from '@fpp/table/contract'
import { PokerTable } from './table.tsx'

export const entry: Entry = {
  manifest: {
    name: 'table-fable',
    direction:
      'A quiet card table in a wooden rail, and beside it the result as a data table: per card the votes, the share and the names',
    author: 'fable',
    dependencies: ['basalt-ui@3.12.0'],
  },
  Table: PokerTable,
}
