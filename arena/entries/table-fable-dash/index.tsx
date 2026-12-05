/**
 * table-fable-dash: the quiet card table of table-fable with the result as an insight panel: stat cards with small charts over a
 * compact list of who voted what.
 */
import type { Entry } from '@fpp/table/contract'
import { PokerTable } from './table.tsx'

export const entry: Entry = {
  manifest: {
    name: 'table-fable-dash',
    direction:
      'A quiet card table in a wooden rail, and beside it an insight panel: stat cards with small charts over a list of who voted what',
    author: 'fable',
    dependencies: ['basalt-ui@3.12.0'],
  },
  Table: PokerTable,
}
