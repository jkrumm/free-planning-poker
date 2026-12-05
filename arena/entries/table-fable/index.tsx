/**
 * table-fable: a quiet card table. An oval of flat felt in a padded rail, name plates on the rail, plain cards dealt
 * face down and turned in one wave, and the result written out value by value with the names that played it.
 */
import type { Entry } from '@fpp/table/contract'
import { PokerTable } from './table.tsx'

export const entry: Entry = {
  manifest: {
    name: 'table-fable',
    direction:
      'A quiet card table: plain cards dealt onto flat felt, turned in one wave, and the result written out value by value with the names that played it',
    author: 'fable',
    dependencies: [],
  },
  Table: PokerTable,
}
