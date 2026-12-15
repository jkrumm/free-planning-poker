// Every word of the statistics page and its islands (invariant 18). Numbers and dates are formatted by the caller.
export const statsStrings = {
  heading: 'Analytics',
  asOf: 'Figures from',
  utc: 'UTC',
  rounds: { text: 'Rounds this week' },
  votes: { text: 'Votes this week' },
  estimatorsNew: { text: 'New users this week', footer: 'Same days last week' },
  allTime: 'All time',
  consensusRate: {
    text: 'Consensus rate',
    sub: 'Rounds in which the whole table agreed',
    footer: 'Rounds with consensus',
    spark: 'Consensus rate per week over the last 52 weeks',
  },
  tablesOpen: {
    text: 'Tables open now',
    footer: 'Most at once, last 30 days',
    spark: 'Most tables open at once on each day of the last 30 days',
  },
  comparison: { change: 'against last week' },
  weeks: {
    text: 'Rounds per week',
    sub: 'Last 52 weeks',
    series: 'Rounds',
  },
  cards: { text: 'Votes per card', sub: 'Votes per card, all time', series: 'Votes' },
  decks: {
    fibonacci: 'Fibonacci',
    'modified-fibonacci': 'Modified Fibonacci',
    't-shirt': 'T-shirt sizes',
    'powers-of-two': 'Powers of two',
  } as Record<string, string>,
  heatmap: { text: 'Rounds by weekday and hour (UTC)', sub: 'Last 52 weeks', value: 'Rounds' },
  /** Monday first, as the API numbers them (1 to 7). */
  weekdays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  noRounds: 'No rounds yet.',
} as const
