import type { Play } from './scripts.ts'

/**
 * The bots' cards at the hero's game: the owner asked for a spread (2026-12-15), so no topic opens on one value. The first
 * topic's cards are down before the page loads; on a second round the table converges, as a team does once it talked.
 */
export const HERO_PLAYS: readonly (readonly Play[])[] = [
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

/**
 * The bots' cards at a game that answers the visitor (lab/play): the owner asked for bots that vote near his card
 * (2026-12-21). On the first topic their cards are down before the page loads, so they keep a spread around a typo's
 * estimate; on the others they wait for the visitor's card and answer within two places of it (`lean`, dealer.ts
 * `answer`): the second topic lands near it, the third splits, and on the vote after the split they meet it. `card` is
 * what a bot plays when the visitor's card is no estimate.
 */
export const NEAR_PLAYS: readonly (readonly Play[])[] = [
  [
    { seat: 2, card: '2', again: '2', after: 450 },
    { seat: 1, card: '1', again: '2', after: 800 },
    { seat: 3, card: '2', again: '2', after: 1100 },
  ],
  [
    { seat: 3, card: '5', again: '5', after: 500, lean: 0 },
    { seat: 1, card: '8', again: '5', after: 900, lean: 1 },
    { seat: 2, card: '5', again: '5', after: 1300, lean: 0 },
  ],
  [
    { seat: 1, card: '13', again: '8', after: 500, lean: 1 },
    { seat: 3, card: '8', again: '8', after: 850, lean: 0 },
    { seat: 2, card: '21', again: '8', after: 1250, lean: 2 },
  ],
]

/** The visitor's card on each topic while the game plays by itself. */
export const NEAR_PICKS: readonly string[] = ['2', '5', '8']
