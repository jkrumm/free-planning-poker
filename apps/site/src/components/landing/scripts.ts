/**
 * The game's tables as scripts for `playScript` (`@fpp/room-core/sim`): plain data with a fixed seed, so the room's own
 * reducer seats the visitor (seat 0) and three bots, and every build and every visitor gets the same table. One script
 * per topic; what each bot then plays on it, and when, is `PLAYS`, which the dealer plays in the browser (dealer.ts).
 * The bots' names are people in a demo; the visitor's name, the room's and the topics are words of the page
 * (strings.landing.*.ts).
 */
import type { Script, ScriptAction } from '@fpp/room-core/sim'
import type { LandingWords } from '../../strings.landing.en.ts'

export const BOTS = ['Mara', 'Jonas', 'Aiko'] as const

/** Seconds between the last vote and the automatic reveal: long enough to see it coming, short enough to wait for. */
export const COUNTDOWN_S = 2

export type Play = { readonly seat: number; readonly card: string; readonly after: number }

/**
 * Per topic, each bot's card (seats 1 to 3) and its wait in ms after the visitor's first vote, in the order they vote.
 * The first topic is small and the bots agree on it, so a visitor who agrees sees the cards gather; the second leans
 * to one card; the third splits. The bots vote blind: what the visitor picks changes the outcome, never their cards.
 */
export const PLAYS: readonly (readonly Play[])[] = [
  [
    { seat: 2, card: '1', after: 450 },
    { seat: 1, card: '1', after: 800 },
    { seat: 3, card: '1', after: 1100 },
  ],
  [
    { seat: 3, card: '5', after: 400 },
    { seat: 1, card: '3', after: 850 },
    { seat: 2, card: '5', after: 1150 },
  ],
  [
    { seat: 1, card: '8', after: 500 },
    { seat: 3, card: '5', after: 800 },
    { seat: 2, card: '13', after: 1200 },
  ],
]

/** The table of one topic as it opens: everyone seated, auto reveal on, nobody has voted. */
export const gameScript = (demo: LandingWords['demo'], nth: number): Script => {
  const seated: ScriptAction[] = [demo.you, ...BOTS].map((name) => ({ do: 'join', name }))
  return {
    seed: 9101 + nth,
    room: demo.room,
    steps: [
      {
        after: 0,
        actions: [
          ...seated,
          { do: 'settings', seat: 0, autoReveal: true, revealCountdown: COUNTDOWN_S },
          { do: 'title', seat: 0, title: demo.topics[nth] ?? '' },
        ],
      },
    ],
  }
}
