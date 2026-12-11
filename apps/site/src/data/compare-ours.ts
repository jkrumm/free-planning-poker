/**
 * Our own row of the landing page's comparison: where each cell can be checked and the day it was. The other rows
 * take theirs from the facts of the comparison pages (src/content/vs, `column`).
 */
import type { VsColumn } from '../lib/entry-schema.ts'

const REPOSITORY = 'https://github.com/jkrumm/free-planning-poker/blob/master'
const read = new Date('2026-12-11')

export const ours: Readonly<Record<Exclude<VsColumn, 'ahead'>, { source: string; read: Date }>> = {
  account: { source: '/privacy', read },
  rounds: { source: `${REPOSITORY}/packages/room-core/src/protocol/names.ts`, read },
  ads: { source: '/privacy', read },
  cookies: { source: '/privacy', read },
  seats: { source: `${REPOSITORY}/packages/room-core/src/protocol/names.ts`, read },
}
