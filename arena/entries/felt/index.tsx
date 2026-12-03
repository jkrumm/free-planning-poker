/**
 * The felt table: a card table seen from above. Cards are dealt face down onto the felt, turned over around the
 * table at the reveal and gathered into piles at the centre that form the spread.
 */
import type { Entry } from '@fpp/table/contract'
import { FeltTable } from './table.tsx'

export const entry: Entry = {
  manifest: {
    name: 'felt',
    direction: 'A felt card table seen from above, cards dealt and turned',
    author: 'factory opus seat',
    dependencies: [],
  },
  Table: FeltTable,
}
