import type { Entry } from '@fpp/table/contract'
import { AstraTable } from './table.tsx'

export const entry: Entry = {
  manifest: {
    name: 'table-astra',
    direction: 'A softly lit poker table, with every face in the spread',
    author: 'astra',
    dependencies: [],
  },
  Table: AstraTable,
}
