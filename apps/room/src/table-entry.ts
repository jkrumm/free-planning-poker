/**
 * The one module that imports a table (docs/v9/TABLE-BRIEF.md, The contract): the picked table of packages/table
 * (v9-table-pick, docs/v9/evidence/table-pick.md). Everything the contract
 * asks of a host is built here: the messages from the catalogue, the preferences, and the command each intent
 * becomes. The view with the own vote as the person sees it is `own-view.ts`.
 *
 * The table's `now` is the server's clock (docs/v9/ARCHITECTURE.md, Client; `useRoomClock`), as the view's deadlines
 * are. The client's effects reach the table as they arrive, stamped on the device's clock, which no table reads, and a
 * reaction the table throws goes out as an effect (`fxOf`).
 */
import type { Prefs, RoomEffect } from '@fpp/room-client'
import {
  type Card,
  type Command,
  type Deck,
  type Fx,
  SPECIAL_CARDS,
  type View,
} from '@fpp/room-core/types'
import { keyOf } from '@fpp/room-core/view'
import type {
  Intent,
  Preferences,
  SeatStatus,
  TableEffect,
  TableMessages,
  TableProps,
} from '@fpp/table/contract'
import { plural, t } from '@lingui/core/macro'
import { lazy } from 'react'

export type { TableProps }

/**
 * The table component, loaded as a chunk of its own when the room first draws it: its chart, data table and menu
 * stay out of the room's entry (scripts/budget.ts).
 */
export const Table = lazy(() => import('@fpp/table').then((module) => ({ default: module.Table })))

/** What a poke looks like on a table that draws effects as emoji. */
const POKE = '👉'

/**
 * The client's effects as the contract's. The table draws a poke for the person poked alone, and none of them in a
 * calm room or one that switched reactions off.
 */
export const tableEffects = (effects: readonly RoomEffect[]): readonly TableEffect[] =>
  effects.map((effect) => {
    const base = { id: effect.id, from: effect.from, at: effect.at }
    return effect.type === 'seat.react'
      ? { ...base, kind: 'reaction', to: effect.payload.to, emoji: effect.payload.emoji }
      : { ...base, kind: 'poke', to: effect.payload.to, emoji: POKE }
  })

const REACTIONS = ['👍', '🎉', '🤔', '☕', '🔥']

/** A seat's status in words. */
const statusText = (seat: SeatStatus): string => {
  switch (seat) {
    case 'voted':
      return t`voted`
    case 'waiting':
      return t`not voted yet`
    case 'away':
      return t`away`
    case 'reconnecting':
      return t`reconnecting`
    case 'gone':
      return t`left`
    case 'spectator':
      return t`watching`
    case 'revealed':
      return t`revealed`
  }
}
/** The key of every card the hand can hold, by label: what the table's badges show (room-core `keyOf`). */
export const tableKeyHints = (deck: Deck): ReadonlyMap<string, string> =>
  new Map(
    [...deck.cards, ...SPECIAL_CARDS].flatMap((card) => {
      const key = keyOf(card)
      return key === undefined ? [] : [[card.label, key] as const]
    }),
  )

/** A card's spoken name. */
const cardName = (shown: Card): string =>
  shown.label === '?' ? t`Abstain` : shown.label === '☕' ? t`Break` : shown.label

/** Every word the table may show, in the active language: call it during a render that follows the language. */
export function tableMessages(locale: string): TableMessages {
  return {
    locale,
    table: t`Planning poker table`,
    seat: ({ name, self, status: seat }) => {
      const state = statusText(seat)
      return self ? t`${name} (you), ${state}` : t`${name}, ${state}`
    },
    status: statusText,
    card: cardName,
    cardBack: t`Face-down card`,
    unsent: t`Not sent yet`,
    hand: t`Your cards`,
    voteFor: ({ card: chosen, selected }) => {
      const label = cardName(chosen)
      return selected ? t`Vote ${label}, selected` : t`Vote ${label}`
    },
    clear: t`Take back my vote`,
    reveal: t`Reveal cards`,
    reset: t`Reset`,
    cancel: t`Cancel the reveal`,
    revote: t`Vote again`,
    next: t`Next topic`,
    settle: (chosen) => {
      const label = cardName(chosen)
      return t`Decide on ${label}`
    },
    decide: t`Decide`,
    decideOther: t`Other…`,
    results: t`Results`,
    remove: (name) => t`Remove ${name}`,
    poke: (name) => t`Poke ${name}`,
    react: ({ emoji, name }) => (name === null ? t`Throw ${emoji}` : t`Throw ${emoji} at ${name}`),
    reactions: REACTIONS,
    progress: ({ voted, players }) =>
      plural(players, { one: `${voted} of # player voted`, other: `${voted} of # players voted` }),
    countdown: (seconds) =>
      plural(seconds, { one: 'Revealing in # second', other: 'Revealing in # seconds' }),
    outcome: ({ outcome, low, high }) =>
      outcome === 'consensus'
        ? t`Consensus`
        : outcome === 'near'
          ? t`Near consensus: ${low} to ${high}`
          : t`Split: ${low} to ${high}`,
    median: (value) => t`Median ${value}`,
    mostCommon: (value) => t`Most common ${value}`,
    average: (value) => t`Average ${value}`,
    decided: (label) => t`Decided: ${label}`,
    untitledTopic: t`Untitled topic`,
    round: (no) => t`Round ${no}`,
    spectators: (count) => plural(count, { one: '# spectator', other: '# spectators' }),
    tally: ({ label, count }) => t`${count} × ${label}`,
    result: {
      title: t`Result`,
      waiting: t`Reveal the cards to see who voted what.`,
      card: t`Card`,
      votes: t`Votes`,
      names: t`Voted by`,
      median: t`Median`,
      average: t`Average`,
      spread: t`Spread`,
      agreement: t`Agreement`,
      suggested: t`Suggested`,
      lowest: t`Lowest`,
      highest: t`Highest`,
      distribution: t`Distribution`,
      whoVotedWhat: t`Who voted what`,
      range: ({ low, high }) => t`${low} to ${high}`,
      agreementOn: ({ count, total, label }) => t`${count} of ${total} on ${label}`,
      extremes: ({ lowest, highest }) => t`${lowest} voted lowest, ${highest} highest`,
      decided: t`Decided`,
      before: ({ low, high }) =>
        low === high ? t`Round before: ${low}` : t`Round before: ${low} to ${high}`,
      missing: t`Not voted yet`,
      spectators: t`Spectators`,
      expand: t`Expand the result`,
      collapse: t`Collapse the result`,
      apart: (cards) => plural(cards, { one: '# card apart', other: '# cards apart' }),
      votesPerCard: t`Votes per card`,
      perRound: (figure) => t`${figure} per round`,
      reads: ({ figure, value }) => t`${figure}: ${value}`,
    },
  }
}

/** The contract's preferences: the device's choices, and the system's where the person left them to it. */
export function tablePreferences(
  prefs: Prefs,
  system: { readonly dark: boolean; readonly reducedMotion: boolean },
): Preferences {
  return {
    calm: prefs.calm,
    reducedMotion: system.reducedMotion || prefs.calm,
    sound: prefs.sound,
    haptics: prefs.haptics,
    theme: prefs.theme === 'system' ? (system.dark ? 'dark' : 'light') : prefs.theme,
  }
}

/**
 * The command an intent becomes, for the round the view shows. `react` and `poke` are no commands but
 * effects (`fxOf`), so they have none.
 */
export function commandOf(intent: Intent, view: View): Command | null {
  const round = view.activity.current
  switch (intent.type) {
    case 'vote':
      return { type: 'poker.vote', payload: { round, card: intent.card.label } }
    case 'clear':
      return { type: 'poker.clearVote', payload: { round } }
    case 'reveal':
      return { type: 'poker.reveal', payload: { round } }
    case 'reset':
      return { type: 'poker.reset', payload: { round } }
    case 'cancel':
      return { type: 'poker.cancelReveal', payload: { round } }
    case 'settle':
      return { type: 'poker.settle', payload: { round, card: intent.card.label } }
    case 'revote':
      return { type: 'poker.revote', payload: { round } }
    case 'next':
      return { type: 'topic.next', payload: { round } }
    case 'kick':
      return { type: 'seat.kick', payload: { seat: intent.seat } }
    case 'react':
    case 'poke':
      return null
  }
}

/** The effect an intent becomes: a reaction, thrown at a seat or at the table, or a poke. Every other is a command. */
export function fxOf(intent: Intent): Fx | null {
  if (intent.type === 'react')
    return { type: 'seat.react', payload: { emoji: intent.emoji, to: intent.to } }
  return intent.type === 'poke' ? { type: 'seat.poke', payload: { to: intent.seat } } : null
}
