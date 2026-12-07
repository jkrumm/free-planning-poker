/**
 * The picked table (docs/v9/evidence/table-pick.md): table-fable from the arena, taken whole by the owner's pick of
 * 2026-12-07. An oval of flat felt in a flat rail, name plates on the rail, plain cards dealt face down and turned in
 * one wave, and beside the table the result card. The room mounts it through apps/room/src/table-entry.ts, the arena
 * lists it as the entry "table".
 */
import type { Entry } from './contract.ts'
import { PokerTable } from './table.tsx'

export const Table = PokerTable

export const entry: Entry = {
  manifest: {
    name: 'table',
    direction:
      'The picked table: table-fable from the arena, in a flat wooden rail, with the result card beside it',
    author: 'v9-table-pick',
    dependencies: ['basalt-ui@3.16.0', 'canvas-confetti@1.9.4'],
  },
  Table: PokerTable,
}
