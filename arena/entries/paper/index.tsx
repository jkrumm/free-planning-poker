import type { Entry } from '@fpp/table/contract'
import { PaperTable } from './table.tsx'

export const entry: Entry = {
  manifest: {
    name: 'paper',
    direction: 'Paper and ink: hand-drawn cards and handwritten-style marks on a ruled desk pad',
    author: 'factory open seat',
    dependencies: [],
  },
  Table: PaperTable,
}
