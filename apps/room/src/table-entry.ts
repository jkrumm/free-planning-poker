/**
 * The one module that imports a table (docs/v9/TABLE-BRIEF.md, The contract): the picked table of packages/table
 * (v9-table-pick, docs/v9/evidence/table-pick.md). Everything the contract
 * asks of a host is built here: the messages from the catalogue, the preferences, the view with the own vote as the
 * person sees it, and the command each intent becomes.
 *
 * The table's `now` is the device clock (docs/v9/ARCHITECTURE.md, Client): the view's deadlines are the server's times,
 * and the protocol carries no clock of its own yet. The client's effects reach the table as they arrive, and a reaction
 * the table throws goes out as an effect (`fxOf`).
 */
import type { Prefs, RoomClientState, RoomEffect } from '@fpp/room-client'
import { findCard, type Card, type Command, type Fx, type View } from '@fpp/room-core/types'
import type {
  Intent,
  Preferences,
  SeatStatus,
  TableEffect,
  TableMessages,
  TableProps,
  TableSize,
} from '@fpp/table/contract'
import { plural, t } from '@lingui/core/macro'
import { lazy } from 'react'

export type { TableProps, TableSize }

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
    hand: t`Your cards`,
    voteFor: ({ card: chosen, selected }) => {
      const label = cardName(chosen)
      return selected ? t`Vote ${label}, selected` : t`Vote ${label}`
    },
    clear: t`Take back my vote`,
    reveal: t`Reveal cards`,
    cancel: t`Stop the countdown`,
    revote: t`Vote again`,
    next: t`Next topic`,
    settle: (chosen) => {
      const label = cardName(chosen)
      return t`Settle on ${label}`
    },
    decide: t`Decide`,
    remove: (name) => t`Remove ${name}`,
    react: ({ emoji, name }) => (name === null ? t`Throw ${emoji}` : t`Throw ${emoji} at ${name}`),
    reactions: REACTIONS,
    progress: ({ voted, players }) =>
      plural(players, { one: `${voted} of # player voted`, other: `${voted} of # players voted` }),
    countdown: (seconds) =>
      plural(seconds, { one: 'Revealing in # second', other: 'Revealing in # seconds' }),
    outcome: ({ outcome, low, high }) =>
      outcome === 'consensus'
        ? t`Consensus on ${low}`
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
      spectators: t`Spectators`,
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
    view: prefs.view,
    theme: prefs.theme === 'system' ? (system.dark ? 'dark' : 'light') : prefs.theme,
  }
}

/**
 * The view as the person sees it: the own card at once, before the room has acknowledged it (`ownVote`, the one
 * optimism of the client). Nothing else differs from the room's view.
 */
export function tableView(view: View, ownVote: RoomClientState['ownVote']): View {
  if (ownVote === null) return view
  const self = view.self
  const rounds = view.activity.rounds.map((round) => {
    if (round.id !== ownVote.round || round.state !== 'voting') return round
    const card = findCard(round.deck, ownVote.card) ?? null
    const votes = round.votes.filter((vote) => vote.seat !== self)
    return { ...round, votes: [...votes, { seat: self, card }] }
  })
  return { ...view, activity: { ...view.activity, rounds } }
}

/**
 * The command an intent becomes, for the round the view shows. `react` is no command but an effect (`fxOf`), so it
 * has none.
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
      return null
  }
}

/** The effect an intent becomes: a thrown reaction, at a seat or at the table. Every other intent is a command. */
export function fxOf(intent: Intent): Fx | null {
  return intent.type === 'react'
    ? { type: 'seat.react', payload: { emoji: intent.emoji, to: intent.to } }
    : null
}
