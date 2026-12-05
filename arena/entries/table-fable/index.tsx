/**
 * table-fable: a card table under one lamp. An oval of felt in a padded rail, real cards dealt face down and turned in
 * a wave, and a result that seats every person at the value they played.
 */
import type { Entry } from '@fpp/table/contract'
import { PokerTable } from './table.tsx'

export const entry: Entry = {
  manifest: {
    name: 'table-fable',
    direction:
      'A card table under one lamp: real cards dealt onto calm felt, turned in a wave, and every person seated at the value they played',
    author: 'fable',
    dependencies: [],
  },
  Table: PokerTable,
}
