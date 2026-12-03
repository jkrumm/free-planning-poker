/**
 * playful: a toy-box table. Bouncy cards in candy colours, a vote that pops onto its seat, a reveal that turns the
 * cards in a wave and ends on a punchline: a slammed stamp, with confetti when the room agrees.
 */
import type { Entry } from '@fpp/table/contract'
import { PlayfulTable } from './table.tsx'

export const entry: Entry = {
  manifest: {
    name: 'playful',
    direction: 'A toy-box table: bouncy candy-coloured cards and a reveal that ends on a punchline',
    author: 'factory lead seat',
    dependencies: [],
  },
  Table: PlayfulTable,
}
