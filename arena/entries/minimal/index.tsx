import type { Entry } from '@fpp/table/contract'
import { MinimalTable } from './table.tsx'

export const entry: Entry = {
  manifest: {
    name: 'minimal',
    direction:
      'An editorial score sheet—large vote values, quiet rules, and a reveal that lands without choreography.',
    author: 'factory open seat',
    dependencies: [],
  },
  Table: MinimalTable,
}
