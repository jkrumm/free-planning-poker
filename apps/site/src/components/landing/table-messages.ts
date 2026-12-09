/**
 * The table's messages (`@fpp/table/contract`) from the room's catalogue as the page read it (catalogue.ts): the same
 * words the room's own table shows, built the way `apps/room/src/table-entry.ts` builds them, the result card's
 * included. The round's timer has no words in the room's catalogue (the room shows its clock in the round bar), so the
 * page passes its own.
 */
import type { Card } from '@fpp/room-core/types'
import type { SeatStatus, TableMessages } from '@fpp/table/contract'
import type { LandingMessages } from './catalogue.ts'
import { formatMessage } from './icu.ts'

/** The reactions the room offers; the demo tables throw none themselves. */
const REACTIONS = ['👍', '🎉', '🤔', '☕', '🔥']

/** The timer's words from the page's strings: its label and how it reads with the clock ("Voting time {clock}"). */
export type TimerWords = { readonly label: string; readonly reads: string }

export function tableMessages(
  words: LandingMessages['app'],
  locale: string,
  timer?: TimerWords,
): TableMessages {
  const say = (template: string, values: Readonly<Record<string, string | number>> = {}) =>
    formatMessage(template, values, locale)
  const status = (seat: SeatStatus): string => words[seat]
  const card = (shown: Card): string =>
    shown.label === '?' ? words.abstain : shown.label === '☕' ? words.break : shown.label
  return {
    locale,
    table: words.table,
    seat: ({ name, self, status: seat }) =>
      say(self ? words.seatSelf : words.seatOther, { name, state: status(seat) }),
    status,
    card,
    cardBack: words.cardBack,
    hand: words.hand,
    voteFor: ({ card: chosen, selected }) =>
      say(selected ? words.voteForSelected : words.voteFor, { label: card(chosen) }),
    clear: words.clear,
    reveal: words.reveal,
    cancel: words.cancel,
    revote: words.revote,
    next: words.next,
    settle: (chosen) => say(words.settle, { label: card(chosen) }),
    react: ({ emoji, name }) =>
      name === null ? say(words.reactAtTable, { emoji }) : say(words.reactAt, { emoji, name }),
    reactions: REACTIONS,
    progress: ({ voted, players }) => say(words.progress, { voted, players }),
    countdown: (seconds) => say(words.countdown, { seconds }),
    outcome: ({ outcome, low, high }) =>
      say(
        outcome === 'consensus' ? words.consensus : outcome === 'near' ? words.near : words.split,
        {
          low,
          high,
        },
      ),
    median: (value) => say(words.median, { value }),
    mostCommon: (value) => say(words.mostCommon, { value }),
    average: (value) => say(words.average, { value }),
    decided: (label) => say(words.decided, { label }),
    untitledTopic: words.untitledTopic,
    round: (no) => say(words.round, { no }),
    spectators: (count) => say(words.spectators, { count }),
    tally: ({ label, count }) => say(words.tally, { label, count }),
    decide: words.decide,
    timer:
      timer === undefined
        ? undefined
        : { label: timer.label, reads: (clock) => say(timer.reads, { clock }) },
    result: {
      title: words.resultTitle,
      waiting: words.resultWaiting,
      card: words.resultCard,
      votes: words.resultVotes,
      names: words.resultNames,
      median: words.resultMedian,
      average: words.resultAverage,
      spread: words.resultSpread,
      agreement: words.resultAgreement,
      suggested: words.resultSuggested,
      lowest: words.resultLowest,
      highest: words.resultHighest,
      distribution: words.resultDistribution,
      whoVotedWhat: words.resultWhoVotedWhat,
      range: ({ low, high }) => say(words.resultRange, { low, high }),
      decided: words.resultDecided,
      spectators: words.resultSpectators,
      agreementOn: ({ count, total, label }) =>
        say(words.resultAgreementOn, { count, total, label }),
      extremes: ({ lowest, highest }) => say(words.resultExtremes, { lowest, highest }),
      apart: (cards) => say(words.resultApart, { cards }),
      votesPerCard: words.resultVotesPerCard,
      perRound: (figure) => say(words.resultPerRound, { figure }),
      reads: ({ figure, value }) => say(words.resultReads, { figure, value }),
    },
  }
}
