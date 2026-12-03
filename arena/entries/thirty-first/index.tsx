/**
 * thirty-first: one card board designed at thirty seats and shrunk, not stretched, down to two. Every seat is a card on
 * the felt; the board's size, the card's size and the reveal's histogram all come from one pure layout (layout.ts).
 */
import type { Entry } from '@fpp/table/contract'
import { ThirtyFirstTable } from './table.tsx'

export const entry: Entry = {
  manifest: {
    name: 'thirty-first',
    direction:
      'Built for thirty seats first, then shrunk to two: every seat is a card on one board, and the reveal deals them into a histogram',
    author: 'factory opus seat',
    dependencies: [],
  },
  Table: ThirtyFirstTable,
}
