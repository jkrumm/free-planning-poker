import type { Play } from '../landing/scripts.ts'

/**
 * The bots' cards on /lab/hand: the owner asked for a spread (2026-12-15), so no topic opens on one value. The first
 * topic's cards are down before the page loads; on a second round the table converges, as a team does once it talked.
 */
export const LAB_PLAYS: readonly (readonly Play[])[] = [
  [
    { seat: 2, card: '2', again: '2', after: 450 },
    { seat: 1, card: '1', again: '2', after: 800 },
    { seat: 3, card: '5', again: '3', after: 1100 },
  ],
  [
    { seat: 3, card: '8', again: '5', after: 400 },
    { seat: 1, card: '3', again: '5', after: 850 },
    { seat: 2, card: '5', again: '5', after: 1150 },
  ],
  [
    { seat: 1, card: '13', again: '8', after: 500 },
    { seat: 3, card: '5', again: '8', after: 800 },
    { seat: 2, card: '8', again: '8', after: 1200 },
  ],
]
