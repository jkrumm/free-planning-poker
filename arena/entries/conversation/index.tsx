/**
 * Conversation: the table as a thread. Seats are a list of people, a played card is a message from one of them, the
 * reveal is every message arriving at once under a pinned summary.
 */
import type { Entry } from '@fpp/table/contract'
import { ConversationTable } from './table.tsx'

export const entry: Entry = {
  manifest: {
    name: 'conversation',
    direction: 'A conversation: seats as a list of people, cards played like messages',
    author: 'factory lead seat',
    dependencies: [],
  },
  Table: ConversationTable,
}
