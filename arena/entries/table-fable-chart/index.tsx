/**
 * table-fable-chart: the quiet card table of table-fable with the result as a distribution: a bar chart whose bars build with the
 * wave, the suggested card lit, and the names per bar under it.
 */
import type { Entry } from '@fpp/table/contract'
import { PokerTable } from './table.tsx'

export const entry: Entry = {
  manifest: {
    name: 'table-fable-chart',
    direction:
      'A quiet card table in a wooden rail, and beside it the result as a distribution: the bar chart is the decision, with the names per bar',
    author: 'fable',
    dependencies: ['basalt-ui@3.12.0'],
  },
  Table: PokerTable,
}
