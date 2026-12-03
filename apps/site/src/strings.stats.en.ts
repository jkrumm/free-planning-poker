// Every word of the statistics page and its islands (invariant 18). Numbers and dates are formatted by the caller.
export const statsStrings = {
  heading: 'Analytics',
  intro:
    'What teams do with Free Planning Poker, counted from the rounds themselves: no names, no rooms, no votes of one person.',
  /** The citable sentence of the page, around the figures of the snapshot it was built from. */
  summary: {
    asOf: 'As of',
    played: 'teams had played',
    rounds: 'rounds and cast',
    votes: 'votes in',
    rooms: 'rooms created.',
    consensus: 'of the rounds ended in consensus.',
  },
  refresh:
    'The page asks once for fresh figures when you reach the first block, and each block names the time of the figures it shows.',
  asOf: 'Figures from',
  utc: 'UTC',
  sections: {
    now: 'This week and in total',
    weeks: 'Rounds per week',
    cards: 'Card popularity',
    when: 'When the world estimates',
  },
  rounds: { text: 'Rounds played', current: 'This week', previous: 'Last week' },
  votes: { text: 'Votes cast', current: 'This week', previous: 'Last week' },
  roomsCreated: { text: 'Rooms created', current: 'This week', previous: 'Last week' },
  consensusRate: {
    text: 'Consensus rate',
    sub: 'Rounds in which the whole table agreed',
    footer: 'Rounds with consensus',
    spark: 'Consensus rate per week over the last 52 weeks',
  },
  tablesOpen: {
    text: 'Tables open',
    sub: 'Rooms running when the figures were read',
    footer: 'Most at once, last 30 days',
    spark: 'Most tables open at once on each day of the last 30 days',
  },
  comparison: {
    change: 'against last week',
    before:
      'The change compares this week with last week over the same number of working days, Monday to Friday in UTC',
    days: 'this time',
    after: 'public holidays are not taken into account.',
  },
  weeks: {
    text: 'Rounds per week',
    sub: 'Last 52 weeks',
    series: 'Rounds',
  },
  cards: { text: 'Votes per card', series: 'Votes' },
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
