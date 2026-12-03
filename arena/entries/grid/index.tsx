import type { Entry } from '@fpp/table/contract'
import { GridTable } from './table.tsx'

export const entry: Entry = {
  manifest: {
    name: 'grid',
    direction: 'A strict grid, every seat a tile of the same size',
    author: 'factory open seat',
    dependencies: [],
  },
  Table: GridTable,
}
