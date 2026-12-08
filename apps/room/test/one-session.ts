import history from './insights-history.json' with { type: 'json' }

const DAY = '2026-11-26'

/**
 * The seeded history cut to its first day: one session, its rounds each split between 5 and 8 (one deck position
 * apart, no consensus), so every round spreads 1 and the typical spread is 1 position.
 */
export const oneSessionHistory = {
  room: history.room,
  topics: history.topics.flatMap(({ rounds, ...topic }) => {
    const kept = rounds.filter((round) => round.result.at.startsWith(DAY))
    if (kept.length === 0) return []
    return [
      {
        ...topic,
        rounds: kept.map((round) => ({
          ...round,
          result: {
            ...round.result,
            round: {
              ...round.result.round,
              consensus: false,
              distribution: [
                { label: '5', value: 5, count: 2 },
                { label: '8', value: 8, count: 1 },
              ],
            },
          },
          figures: { lowest: 5, highest: 8, average: 6.5 },
        })),
      },
    ]
  }),
}
