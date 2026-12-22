/**
 * How closely one round's voters agreed, as the two dimensions `stat_daily` counts it under. Pure, and the one rule for
 * the rollup job and the importer. A round with fewer than two votes is in neither, as is a round of a custom deck.
 */
import { DECKS, distance, type BuiltInDeckId } from '@fpp/room-core/types'
import { CUSTOM_DECK } from './stat-metrics.ts'

/** Votes in the round, special cards included. */
export const VOTER_BUCKETS = ['2', '3-4', '5-6', '7-9', '10+'] as const
export type VoterBucket = (typeof VOTER_BUCKETS)[number]

/** Deck positions between the lowest and the highest card: 0 the same card, 1 neighbours. */
export const SPREAD_BUCKETS = ['0', '1', '2', 'more'] as const
export type SpreadBucket = (typeof SPREAD_BUCKETS)[number]

export const AGREED = 'agreed'
export const SPLIT = 'split'

export type AgreementRound = {
  readonly deck: string
  readonly consensus: boolean
  /** Votes per card; empty for a round imported from v1. */
  readonly distribution: readonly { readonly label: string; readonly count: number }[]
  /** What v1 kept of its round, null for a round played in v9. */
  readonly summary: {
    readonly lowest: number
    readonly highest: number
    readonly count: number
  } | null
}

const voterBucket = (voters: number): VoterBucket => {
  if (voters <= 2) return '2'
  if (voters <= 4) return '3-4'
  if (voters <= 6) return '5-6'
  return voters <= 9 ? '7-9' : '10+'
}

/** The distance between the lowest and the highest card of the deck played by two votes at least. */
function spreadBucket(name: string, played: AgreementRound['distribution']): SpreadBucket | null {
  const deck = DECKS[name as BuiltInDeckId]
  if (deck === undefined) return null
  // A special card, or a value off the deck, is at no distance from anything, itself included.
  const ranked = played.filter(
    ({ label, count }) => count > 0 && distance(deck, label, label) !== null,
  )
  if (ranked.reduce((sum, { count }) => sum + count, 0) < 2) return null
  const apart = Math.max(
    ...ranked.flatMap((a) => ranked.map((b) => distance(deck, a.label, b.label) ?? 0)),
  )
  return apart > 2 ? 'more' : (String(apart) as SpreadBucket)
}

/** The dimensions a round counts under; null where it counts in none. */
export function agreementOf(round: AgreementRound): {
  readonly voters: string | null
  readonly spread: SpreadBucket | null
} {
  const { deck, consensus, distribution, summary } = round
  const voters = summary?.count ?? distribution.reduce((sum, { count }) => sum + count, 0)
  if (deck === CUSTOM_DECK || voters < 2) return { voters: null, spread: null }
  // v1 kept the two ends only, each played by one voter at least.
  const played =
    summary === null
      ? distribution
      : [summary.lowest, summary.highest].map((value) => ({ label: String(value), count: 1 }))
  return {
    voters: `${voterBucket(voters)}/${consensus ? AGREED : SPLIT}`,
    spread: spreadBucket(deck, played),
  }
}
