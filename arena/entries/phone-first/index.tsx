import type { Entry } from '@fpp/table/contract'
import { PhoneTable } from './table.tsx'

export const entry: Entry = {
  manifest: {
    name: 'phone-first',
    direction: 'Built for a phone first, then grown to the wall screen',
    author: 'factory open seat',
    dependencies: [],
  },
  Table: PhoneTable,
}
